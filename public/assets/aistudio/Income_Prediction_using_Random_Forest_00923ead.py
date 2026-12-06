import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    accuracy_score,
    ConfusionMatrixDisplay,
)
from sklearn.preprocessing import OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline


# ---------------------------------------------------------------------------
# 1. Load and preprocess the dataset
# ---------------------------------------------------------------------------
def load_and_preprocess(file_path, min_country_freq=100):
    """Load and preprocess the dataset.

    Returns
    -------
    X : DataFrame of raw features
    y : Series of binary target (1 = >50K, 0 = <=50K)
    preprocessor : unfitted ColumnTransformer
    """
    # Load the dataset
    df = pd.read_csv(file_path)

    # Clean stray whitespace in column names and string values
    df.columns = df.columns.str.strip()
    obj_cols = df.select_dtypes(include="object").columns
    for col in obj_cols:
        df[col] = df[col].str.strip()

    # Replace '?' with NaN
    df = df.replace("?", np.nan)

    # Group rare categories in 'native.country' into 'Other'
    country_counts = df["native.country"].value_counts()
    rare_countries = country_counts[country_counts < min_country_freq].index
    df["native.country"] = df["native.country"].replace(rare_countries, "Other")
    # Keep missing values as NaN so the imputer handles them later

    # Separate features and target
    # Map target: '>50K' -> 1, '<=50K' -> 0 (also handles trailing '.' in some versions)
    y = (
        df["income"]
        .str.replace(".", "", regex=False)
        .map({">50K": 1, "<=50K": 0})
    )
    X = df.drop(columns=["income"])

    # Identify column types
    categorical_cols = X.select_dtypes(include=["object"]).columns.tolist()
    numerical_cols = X.select_dtypes(include=["int64", "float64"]).columns.tolist()

    # Pipelines
    categorical_transformer = Pipeline(steps=[
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("onehot", OneHotEncoder(handle_unknown="ignore")),
    ])

    numerical_transformer = Pipeline(steps=[
        ("imputer", SimpleImputer(strategy="mean")),
    ])

    # Combine into a ColumnTransformer
    preprocessor = ColumnTransformer(transformers=[
        ("num", numerical_transformer, numerical_cols),
        ("cat", categorical_transformer, categorical_cols),
    ])

    return X, y, preprocessor


# ---------------------------------------------------------------------------
# 2. Train the Random Forest model
# ---------------------------------------------------------------------------
def train_model(X_train, y_train):
    """Train the Random Forest Classifier."""
    model = RandomForestClassifier(random_state=42, n_jobs=-1)
    model.fit(X_train, y_train)
    return model


# ---------------------------------------------------------------------------
# 3. Evaluate the model
# ---------------------------------------------------------------------------
def evaluate_model(model, X_test, y_test):
    """Evaluate the model and print metrics."""
    y_pred = model.predict(X_test)

    print("Classification Report:")
    print(classification_report(y_test, y_pred, target_names=["<=50K", ">50K"]))

    print(f"Accuracy: {accuracy_score(y_test, y_pred):.4f}")

    cm = confusion_matrix(y_test, y_pred)
    print("\nConfusion Matrix:")
    print(cm)

    disp = ConfusionMatrixDisplay(confusion_matrix=cm, display_labels=["<=50K", ">50K"])
    disp.plot(cmap="Blues", values_format="d")
    plt.title("Confusion Matrix - Random Forest")
    plt.tight_layout()
    plt.show()

    return y_pred


# ---------------------------------------------------------------------------
# 4. Display feature importance
# ---------------------------------------------------------------------------
def display_feature_importance(model, feature_names, top_n=20):
    """Display feature importance in descending order."""
    importances = model.feature_importances_
    importance_df = (
        pd.DataFrame({"Feature": feature_names, "Importance": importances})
        .sort_values(by="Importance", ascending=False)
        .reset_index(drop=True)
    )

    print(f"\nTop {top_n} Feature Importances:")
    print(importance_df.head(top_n).to_string(index=False))

    # Plot
    top = importance_df.head(top_n).iloc[::-1]
    plt.figure(figsize=(8, 6))
    plt.barh(top["Feature"], top["Importance"], color="steelblue")
    plt.xlabel("Importance")
    plt.title(f"Top {top_n} Feature Importances")
    plt.tight_layout()
    plt.show()

    return importance_df


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
def main():
    file_path = "adult.csv"  # <-- update to your dataset path

    # Load and preprocess
    X, y, preprocessor = load_and_preprocess(file_path)

    # Split BEFORE fitting the preprocessor to avoid data leakage
    X_train_raw, X_test_raw, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    # Fit on training data only, then transform both sets
    X_train = preprocessor.fit_transform(X_train_raw)
    X_test = preprocessor.transform(X_test_raw)

    # Train
    model = train_model(X_train, y_train)

    # Evaluate
    evaluate_model(model, X_test, y_test)

    # Feature importance
    feature_names = preprocessor.get_feature_names_out()
    # Strip the "num__" / "cat__" prefixes for readability
    feature_names = [name.split("__", 1)[1] for name in feature_names]
    display_feature_importance(model, feature_names)


if __name__ == "__main__":
    main()