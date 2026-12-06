import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline

TARGET = "Revenue"
NUMERIC_FEATURES = ["Marketing_Spend", "R&D_Spend", "Administration_Costs", "Number_of_Employees"]
CATEGORICAL_FEATURES = ["Region"]
RANDOM_STATE = 42


# ---------------------------------------------------------------------------
# Step 1: Load and preprocess the dataset
# ---------------------------------------------------------------------------
def load_and_preprocess(file_path):
    """Load dataset and prepare features, target, and preprocessor."""
    df = pd.read_csv(file_path)
    df.columns = df.columns.str.strip()

    # Clean whitespace in the categorical column
    for col in CATEGORICAL_FEATURES:
        df[col] = df[col].astype("string").str.strip()

    # The target cannot be imputed, so drop rows where it is missing
    df = df.dropna(subset=[TARGET]).reset_index(drop=True)

    # Separate features (X) and target (y)
    X = df.drop(columns=[TARGET])
    y = df[TARGET]

    # Numerical pipeline: mean imputation + standard scaling
    numeric_transformer = Pipeline(steps=[
        ("imputer", SimpleImputer(strategy="mean")),
        ("scaler", StandardScaler()),
    ])

    # Categorical pipeline: most-frequent imputation + one-hot encoding
    categorical_transformer = Pipeline(steps=[
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("onehot", OneHotEncoder(handle_unknown="ignore")),
    ])

    preprocessor = ColumnTransformer(transformers=[
        ("num", numeric_transformer, NUMERIC_FEATURES),
        ("cat", categorical_transformer, CATEGORICAL_FEATURES),
    ])

    return X, y, preprocessor


# ---------------------------------------------------------------------------
# Step 2: Train the Linear Regression model
# ---------------------------------------------------------------------------
def train_model(X_train, y_train, preprocessor):
    """Train Linear Regression using a pipeline."""
    model = Pipeline(steps=[
        ("preprocessor", preprocessor),
        ("regressor", LinearRegression()),
    ])
    model.fit(X_train, y_train)
    return model


# ---------------------------------------------------------------------------
# Step 3: Evaluate model performance
# ---------------------------------------------------------------------------
def evaluate_model(model, X_test, y_test):
    """Evaluate the trained model and print MAE, RMSE, and R²."""
    y_pred = model.predict(X_test)

    mae = mean_absolute_error(y_test, y_pred)
    rmse = np.sqrt(mean_squared_error(y_test, y_pred))
    r2 = r2_score(y_test, y_pred)

    print("\nModel Evaluation (Test Set)")
    print("-" * 32)
    print(f"MAE  : {mae:,.2f}")
    print(f"RMSE : {rmse:,.2f}")
    print(f"R²   : {r2:.4f}")

    return {"MAE": mae, "RMSE": rmse, "R2": r2}


# ---------------------------------------------------------------------------
# Step 4: Predict revenue for new input
# ---------------------------------------------------------------------------
def predict_revenue(model, user_input):
    """Predict revenue for a single user input dictionary."""
    input_df = pd.DataFrame([user_input])
    prediction = model.predict(input_df)[0]

    print("\n" + "=" * 40)
    print(f"Predicted Revenue: {prediction:,.2f}")
    if prediction < 0:
        print("Note: the model returned a negative value. These inputs are likely")
        print("outside the range of the historical data, so treat it with caution.")
    print("=" * 40)
    return prediction


# ---------------------------------------------------------------------------
# Input helpers (validation)
# ---------------------------------------------------------------------------
def get_numeric_input(prompt, allow_float=True, min_value=0.0):
    """Keep asking until the user enters a valid number. Returns None if user types 'q'."""
    while True:
        raw = input(prompt).strip().replace(",", "")
        if raw.lower() in ("q", "quit", "exit"):
            return None
        try:
            value = float(raw) if allow_float else int(raw)
        except ValueError:
            kind = "number" if allow_float else "whole number"
            print(f"  Invalid input. Please enter a valid {kind} (or 'q' to quit).")
            continue
        if value < min_value:
            print(f"  Value must be at least {min_value:g}.")
            continue
        return value


def get_region_input(valid_regions):
    """Ask for a region and match it case-insensitively. Returns None if user types 'q'."""
    lookup = {r.lower(): r for r in valid_regions}
    while True:
        raw = input(f"Region ({', '.join(valid_regions)}): ").strip()
        if raw.lower() in ("q", "quit", "exit"):
            return None
        if raw.lower() in lookup:
            return lookup[raw.lower()]
        print(f"  Invalid region. Choose one of: {', '.join(valid_regions)}")


def collect_user_input(valid_regions):
    """Collect all five inputs. Returns None if the user chooses to quit."""
    marketing = get_numeric_input("Marketing Spend: ")
    if marketing is None:
        return None
    rnd = get_numeric_input("R&D Spend: ")
    if rnd is None:
        return None
    admin = get_numeric_input("Administration Costs: ")
    if admin is None:
        return None
    employees = get_numeric_input("Number of Employees: ", allow_float=False, min_value=1)
    if employees is None:
        return None
    region = get_region_input(valid_regions)
    if region is None:
        return None

    return {
        "Marketing_Spend": marketing,
        "R&D_Spend": rnd,
        "Administration_Costs": admin,
        "Number_of_Employees": employees,
        "Region": region,
    }


# ---------------------------------------------------------------------------
# Step 5: Main program
# ---------------------------------------------------------------------------
def main():
    file_path = "data.csv"  # <-- update to your path if needed

    # Load and preprocess
    X, y, preprocessor = load_and_preprocess(file_path)
    valid_regions = sorted(X["Region"].dropna().unique().tolist())

    # Train-test split (fixed random state for reproducibility)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=RANDOM_STATE
    )

    # Train and evaluate
    model = train_model(X_train, y_train, preprocessor)
    evaluate_model(model, X_test, y_test)

    # Interactive prediction loop
    print("\n=== Revenue Prediction Tool ===")
    print("Enter business inputs to estimate revenue. Type 'q' at any prompt to exit.\n")

    while True:
        user_input = collect_user_input(valid_regions)
        if user_input is None:
            break

        predict_revenue(model, user_input)

        again = input("\nMake another prediction? (y/n): ").strip().lower()
        if again not in ("y", "yes"):
            break
        print()

    print("\nThank you for using the Revenue Prediction Tool. Goodbye!")


if __name__ == "__main__":
    main()