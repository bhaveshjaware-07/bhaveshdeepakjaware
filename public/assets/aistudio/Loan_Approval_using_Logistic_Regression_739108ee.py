"""
Loan Approval Predictor (Logistic Regression only)

ASSUMPTIONS
-----------
File path:
    The CSV is looked up in this order:
      1. the path given with --data
      2. ./loan_data.csv           (current working directory)
      3. <script folder>/loan_data.csv
      4. ./data/loan_data.csv
    If none exist, the program explains what to do and exits (no traceback).
    Use --demo to run on synthetic data with the same schema.

Data format:
    * Comma-separated file with a header row.
    * Required columns:
        person_age, person_income, person_home_ownership, person_emp_length,
        loan_int_rate, loan_percent_income, loan_amnt,
        cb_person_cred_hist_length, previous_loan_defaults_on_file, loan_status
    * loan_status: 1 = Approved, 0 = Rejected.
    * Missing values: numeric -> median, categorical -> mode.
    * Extra columns are kept and treated as features automatically.

Usage:
    python loan_model.py                       # looks for loan_data.csv
    python loan_model.py --data path/to/file.csv
    python loan_model.py --demo                # synthetic data, no file needed
    python loan_model.py --no-plots            # skip matplotlib windows
"""

import argparse
import os
import sys

import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    ConfusionMatrixDisplay,
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

TARGET = "loan_status"
RANDOM_STATE = 42
DEFAULT_FILENAME = "loan_data.csv"
REQUIRED_COLUMNS = [
    "person_age", "person_income", "person_home_ownership", "person_emp_length",
    "loan_int_rate", "loan_percent_income", "loan_amnt",
    "cb_person_cred_hist_length", "previous_loan_defaults_on_file", TARGET,
]


# ---------------------------------------------------------------------------
# Custom exception so we can show friendly messages instead of tracebacks
# ---------------------------------------------------------------------------
class DataError(Exception):
    """Raised when the dataset is missing, unreadable, or invalid."""


# ---------------------------------------------------------------------------
# File discovery and loading
# ---------------------------------------------------------------------------
def find_dataset(user_path=None):
    """Return the first existing dataset path, or raise DataError.

    Parameters
    ----------
    user_path : str or None
        Path supplied with --data. Checked first.
    """
    script_dir = os.path.dirname(os.path.abspath(__file__))
    candidates = [
        user_path,
        os.path.join(os.getcwd(), DEFAULT_FILENAME),
        os.path.join(script_dir, DEFAULT_FILENAME),
        os.path.join(os.getcwd(), "data", DEFAULT_FILENAME),
    ]
    candidates = [c for c in candidates if c]

    for path in candidates:
        if os.path.isfile(path):
            return path

    searched = "\n  - ".join(candidates)
    raise DataError(
        f"Could not find '{DEFAULT_FILENAME}'. Looked in:\n  - {searched}\n\n"
        "Fix: place the file in one of these locations, pass --data <path>, "
        "or run with --demo to use synthetic data."
    )


def generate_demo_data(n=3000, seed=RANDOM_STATE):
    """Create a synthetic dataset with the same schema (for testing only)."""
    rng = np.random.default_rng(seed)
    income = rng.lognormal(mean=11.0, sigma=0.5, size=n).round(0)
    loan_amnt = rng.uniform(1000, 35000, size=n).round(0)
    df = pd.DataFrame({
        "person_age": rng.integers(20, 65, size=n),
        "person_income": income,
        "person_home_ownership": rng.choice(["RENT", "MORTGAGE", "OWN", "OTHER"],
                                            size=n, p=[0.45, 0.40, 0.12, 0.03]),
        "person_emp_length": rng.integers(0, 25, size=n).astype(float),
        "loan_int_rate": rng.uniform(5, 20, size=n).round(2),
        "loan_amnt": loan_amnt,
        "cb_person_cred_hist_length": rng.integers(2, 30, size=n),
        "previous_loan_defaults_on_file": rng.choice(["Yes", "No"], size=n, p=[0.2, 0.8]),
    })
    df["loan_percent_income"] = (df["loan_amnt"] / df["person_income"]).round(2)

    # Approval depends on risk factors plus noise
    score = (
        1.0
        - 6.0 * df["loan_percent_income"]
        - 0.12 * (df["loan_int_rate"] - 10)
        - 2.5 * (df["previous_loan_defaults_on_file"] == "Yes")
        + 0.4 * (df["person_home_ownership"].isin(["OWN", "MORTGAGE"]))
        + rng.normal(0, 0.8, size=n)
    )
    df[TARGET] = (score > 0).astype(int)

    # Inject some missing values to exercise the imputers
    for col in ["person_emp_length", "loan_int_rate"]:
        df.loc[rng.choice(n, size=int(0.03 * n), replace=False), col] = np.nan
    return df


def read_dataset(path):
    """Read the CSV with specific error messages for common I/O problems."""
    try:
        df = pd.read_csv(path)
    except FileNotFoundError:
        raise DataError(f"File not found: {path}")
    except PermissionError:
        raise DataError(f"Permission denied when reading: {path}")
    except pd.errors.EmptyDataError:
        raise DataError(f"The file is empty: {path}")
    except pd.errors.ParserError as exc:
        raise DataError(f"Could not parse '{path}' as CSV: {exc}")
    except UnicodeDecodeError:
        raise DataError(f"Could not decode '{path}'. Save it as UTF-8 CSV.")
    except OSError as exc:
        raise DataError(f"Could not read '{path}': {exc}")
    return df


# ---------------------------------------------------------------------------
# 1. Load and preprocess
# ---------------------------------------------------------------------------
def load_and_preprocess(file_path=None, demo=False):
    """Load data, validate it, split features/target, and build the preprocessor.

    Returns
    -------
    X : DataFrame of raw features
    y : Series, binary target (1 = Approved, 0 = Rejected)
    preprocessor : unfitted ColumnTransformer
    """
    if demo:
        print("Running in DEMO mode with synthetic data.\n")
        df = generate_demo_data()
    else:
        path = find_dataset(file_path)
        print(f"Loading dataset: {path}")
        df = read_dataset(path)

    # Normalize column names and text values
    df.columns = df.columns.str.strip()
    for col in df.select_dtypes(include=["object", "string"]).columns:
        df[col] = df[col].str.strip()

    # Validate schema
    missing_cols = [c for c in REQUIRED_COLUMNS if c not in df.columns]
    if missing_cols:
        raise DataError(f"Dataset is missing required column(s): {missing_cols}")

    # Validate and clean the target (it cannot be imputed)
    df[TARGET] = pd.to_numeric(df[TARGET], errors="coerce")
    df = df[df[TARGET].isin([0, 1])].reset_index(drop=True)
    if df[TARGET].nunique() < 2:
        raise DataError("loan_status contains only one class; cannot train a classifier.")
    df = df.drop_duplicates().reset_index(drop=True)

    # Remove impossible values (common data-entry errors in this dataset)
    before = len(df)
    df = df[(df["person_age"].isna() | (df["person_age"] <= 100))
            & (df["person_emp_length"].isna() | (df["person_emp_length"] <= 60))]
    df = df.reset_index(drop=True)
    if before - len(df):
        print(f"Removed {before - len(df)} rows with impossible age/employment values.")

    if len(df) < 20:
        raise DataError(f"Only {len(df)} usable rows after cleaning; need more data.")

    X = df.drop(columns=[TARGET])
    y = df[TARGET].astype(int)

    # Split columns by type
    numerical_cols = [c for c in X.columns if pd.api.types.is_numeric_dtype(X[c])]
    categorical_cols = [c for c in X.columns if c not in numerical_cols]

    print(f"Dataset shape       : {df.shape}")
    print(f"Numerical features  : {numerical_cols}")
    print(f"Categorical features: {categorical_cols}")
    nulls = X.isna().sum()
    print("Missing values      :", nulls[nulls > 0].to_dict() or "none")
    print("Target distribution :",
          y.value_counts(normalize=True).round(3).to_dict(), "(1=Approved, 0=Rejected)\n")

    # Numerical: median imputation, then standardization
    numerical_transformer = Pipeline(steps=[
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler()),
    ])
    # Categorical: mode imputation, then one-hot encoding
    categorical_transformer = Pipeline(steps=[
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("onehot", OneHotEncoder(handle_unknown="ignore")),
    ])

    preprocessor = ColumnTransformer(transformers=[
        ("num", numerical_transformer, numerical_cols),
        ("cat", categorical_transformer, categorical_cols),
    ])
    return X, y, preprocessor


# ---------------------------------------------------------------------------
# 2. Train
# ---------------------------------------------------------------------------
def train_model(X_train, y_train, preprocessor):
    """Fit a pipeline of preprocessing + LogisticRegression on training data."""
    model = Pipeline(steps=[
        ("preprocessor", preprocessor),
        ("classifier", LogisticRegression(max_iter=1000, random_state=RANDOM_STATE)),
    ])
    model.fit(X_train, y_train)
    return model


# ---------------------------------------------------------------------------
# 3. Evaluate
# ---------------------------------------------------------------------------
def evaluate_model(model, X_test, y_test, show_plots=True):
    """Print accuracy, precision, recall, F1, and the confusion matrix."""
    y_pred = model.predict(X_test)

    print("Model Evaluation (Test Set)")
    print("-" * 40)
    print(f"Accuracy  : {accuracy_score(y_test, y_pred):.4f}")
    print(f"Precision : {precision_score(y_test, y_pred, zero_division=0):.4f}")
    print(f"Recall    : {recall_score(y_test, y_pred, zero_division=0):.4f}")
    print(f"F1-Score  : {f1_score(y_test, y_pred, zero_division=0):.4f}")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=["Rejected", "Approved"],
                                zero_division=0))

    cm = confusion_matrix(y_test, y_pred, labels=[0, 1])
    tn, fp, fn, tp = cm.ravel()
    print("Confusion Matrix:\n", cm)
    print(f"\nTrue Rejected (TN): {tn} | False Approved (FP): {fp}")
    print(f"False Rejected (FN): {fn} | True Approved (TP): {tp}")

    if show_plots:
        import matplotlib.pyplot as plt
        ConfusionMatrixDisplay(cm, display_labels=["Rejected", "Approved"]).plot(
            cmap="Blues", values_format="d")
        plt.title("Confusion Matrix - Logistic Regression")
        plt.tight_layout()
        plt.show()
    return y_pred


# ---------------------------------------------------------------------------
# 4. Coefficient insights
# ---------------------------------------------------------------------------
def display_coefficients(model, top_n=15, show_plots=True):
    """Rank predictors by absolute coefficient size and show odds ratios."""
    names = [n.split("__", 1)[1]
             for n in model.named_steps["preprocessor"].get_feature_names_out()]
    coefs = model.named_steps["classifier"].coef_[0]

    coef_df = pd.DataFrame({"Feature": names, "Coefficient": coefs,
                            "Odds_Ratio": np.exp(coefs)})
    coef_df = (coef_df.reindex(coef_df["Coefficient"].abs()
                               .sort_values(ascending=False).index)
               .reset_index(drop=True))

    print("\nTop predictors of loan approval:")
    print(coef_df.head(top_n).round(4).to_string(index=False))
    print("Positive coefficient -> higher approval odds; negative -> lower.")

    if show_plots:
        import matplotlib.pyplot as plt
        top = coef_df.head(top_n).iloc[::-1]
        colors = ["seagreen" if c > 0 else "firebrick" for c in top["Coefficient"]]
        plt.figure(figsize=(8, 6))
        plt.barh(top["Feature"], top["Coefficient"], color=colors)
        plt.axvline(0, color="black", linewidth=0.8)
        plt.xlabel("Coefficient")
        plt.title("Logistic Regression Coefficients")
        plt.tight_layout()
        plt.show()
    return coef_df


# ---------------------------------------------------------------------------
# 5. Single prediction
# ---------------------------------------------------------------------------
def predict_loan_status(model, user_input):
    """Predict approval for one applicant given a dict of feature -> value."""
    input_df = pd.DataFrame([user_input])
    pred = int(model.predict(input_df)[0])
    prob = float(model.predict_proba(input_df)[0][1])

    print("\n" + "=" * 40)
    print(f"Prediction           : {'APPROVED' if pred == 1 else 'REJECTED'}")
    print(f"Approval probability : {prob:.1%}")
    print("=" * 40)
    return pred, prob


# ---------------------------------------------------------------------------
# Input helpers
# ---------------------------------------------------------------------------
QUIT_WORDS = ("q", "quit", "exit")


def get_numeric(prompt, min_value=0.0):
    """Prompt until a valid number >= min_value is entered; None if user quits."""
    while True:
        raw = input(prompt).strip().replace(",", "")
        if raw.lower() in QUIT_WORDS:
            return None
        try:
            value = float(raw)
        except ValueError:
            print("  Invalid input. Enter a number (or 'q' to quit).")
            continue
        if value < min_value:
            print(f"  Value must be at least {min_value:g}.")
            continue
        return value


def get_category(name, valid_values):
    """Prompt until a valid category (case-insensitive) is entered; None on quit."""
    lookup = {str(v).lower(): v for v in valid_values}
    while True:
        raw = input(f"{name} ({'/'.join(map(str, valid_values))}): ").strip()
        if raw.lower() in QUIT_WORDS:
            return None
        if raw.lower() in lookup:
            return lookup[raw.lower()]
        print(f"  Invalid choice. Options: {', '.join(map(str, valid_values))}")


def collect_user_input(X):
    """Ask for every feature in X. Returns a dict, or None if the user quits."""
    record = {}
    for col in X.columns:
        if pd.api.types.is_numeric_dtype(X[col]):
            value = get_numeric(f"{col}: ")
        else:
            value = get_category(col, sorted(X[col].dropna().unique().tolist()))
        if value is None:
            return None
        record[col] = value
    return record


def run_interactive_loop(model, X):
    """Repeatedly predict until the user quits, Ctrl+C is pressed, or input ends."""
    print("\n=== Loan Approval Predictor ===")
    print("Enter applicant details. Type 'q' at any prompt to exit.\n")
    try:
        while True:
            user_input = collect_user_input(X)
            if user_input is None:
                break
            predict_loan_status(model, user_input)
            if input("\nPredict another applicant? (y/n): ").strip().lower() not in ("y", "yes"):
                break
            print()
    except (KeyboardInterrupt, EOFError):
        print("\nInput interrupted.")
    print("\nThank you for using the Loan Approval Predictor. Goodbye!")


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
def parse_args():
    """Parse command-line options."""
    parser = argparse.ArgumentParser(description="Loan approval prediction with Logistic Regression")
    parser.add_argument("--data", help=f"path to {DEFAULT_FILENAME}")
    parser.add_argument("--demo", action="store_true", help="use synthetic data (no file needed)")
    parser.add_argument("--no-plots", action="store_true", help="skip matplotlib figures")
    return parser.parse_args()


def main():
    """Run the full workflow with friendly error handling."""
    args = parse_args()
    show_plots = not args.no_plots

    try:
        X, y, preprocessor = load_and_preprocess(args.data, demo=args.demo)

        # Stratify only when every class has at least 2 samples
        stratify = y if y.value_counts().min() >= 2 else None
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=RANDOM_STATE, stratify=stratify)

        model = train_model(X_train, y_train, preprocessor)
        evaluate_model(model, X_test, y_test, show_plots)
        display_coefficients(model, show_plots=show_plots)

    except DataError as exc:
        print(f"\n[DATA ERROR] {exc}", file=sys.stderr)
        sys.exit(1)
    except ValueError as exc:
        print(f"\n[VALUE ERROR] Problem while processing the data: {exc}", file=sys.stderr)
        sys.exit(1)
    except KeyboardInterrupt:
        print("\nInterrupted by user.")
        sys.exit(130)
    except Exception as exc:  # last-resort safety net
        print(f"\n[UNEXPECTED ERROR] {type(exc).__name__}: {exc}", file=sys.stderr)
        sys.exit(1)

    run_interactive_loop(model, X)


if __name__ == "__main__":
    main()