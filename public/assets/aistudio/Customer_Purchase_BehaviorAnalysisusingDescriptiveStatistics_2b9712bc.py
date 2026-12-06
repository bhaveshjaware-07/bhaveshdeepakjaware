
"""
Statistical Analysis of Restaurant Tips Dataset

Objectives:
1. Descriptive statistics
2. Subgroup analysis by gender and day
3. Dispersion analysis
4. Correlation analysis
5. Data visualization
6. Written interpretations and error handling
"""

import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt


# --------------------------------------------------
# 1. LOAD AND CLEAN DATASET
# --------------------------------------------------

try:
    df = sns.load_dataset("tips")

    if df is None or df.empty:
        raise ValueError("Dataset is empty.")

    required_columns = [
        "total_bill", "tip", "size", "sex", "day"
    ]

    missing_columns = [
        col for col in required_columns if col not in df.columns
    ]

    if missing_columns:
        raise ValueError(
            f"Missing required columns: {missing_columns}"
        )

    # Convert numerical columns safely
    for col in ["total_bill", "tip", "size"]:
        df[col] = pd.to_numeric(df[col], errors="coerce")

    # Remove missing and invalid records
    df = df.dropna(subset=required_columns).copy()

    df = df[
        (df["total_bill"] > 0) &
        (df["tip"] > 0) &
        (df["size"] > 0)
    ].copy()

    if df.empty:
        raise ValueError("No valid records available.")

    print("Dataset loaded and cleaned successfully!")
    print("\nDataset Shape:", df.shape)
    print("\nFirst Five Records:")
    print(df.head())

except Exception as e:
    print("Error while loading dataset:", e)
    raise SystemExit


# --------------------------------------------------
# 2. DESCRIPTIVE STATISTICS
# Mean, Median and Mode
# --------------------------------------------------

variables = ["total_bill", "tip", "size"]

print("\n========== DESCRIPTIVE STATISTICS ==========")

for col in variables:
    print(f"\nStatistics for {col.upper()}")

    mean_value = df[col].mean()
    median_value = df[col].median()
    mode_value = df[col].mode().tolist()

    print("Mean:", round(mean_value, 2))
    print("Median:", round(median_value, 2))
    print("Mode:", mode_value)

    if mean_value > median_value:
        print("Interpretation: Distribution may be positively skewed.")
    elif mean_value < median_value:
        print("Interpretation: Distribution may be negatively skewed.")
    else:
        print("Interpretation: Mean and median are approximately equal.")


# --------------------------------------------------
# 3. SUBGROUP ANALYSIS BY GENDER
# --------------------------------------------------

print("\n========== ANALYSIS BY GENDER ==========")

for group, data in df.groupby("sex", observed=True):

    if data.empty:
        continue

    print(f"\nGender: {group}")
    print("Number of records:", len(data))

    for col in variables:
        print(f"\n{col.upper()}")
        print("Mean:", round(data[col].mean(), 2))
        print("Median:", round(data[col].median(), 2))
        print("Mode:", data[col].mode().tolist())


# --------------------------------------------------
# 4. SUBGROUP ANALYSIS BY DAY
# --------------------------------------------------

print("\n========== ANALYSIS BY DAY ==========")

for group, data in df.groupby("day", observed=True):

    if data.empty:
        continue

    print(f"\nDay: {group}")
    print("Number of records:", len(data))

    for col in variables:
        print(f"\n{col.upper()}")
        print("Mean:", round(data[col].mean(), 2))
        print("Median:", round(data[col].median(), 2))
        print("Mode:", data[col].mode().tolist())


# --------------------------------------------------
# 5. MEASURES OF DISPERSION
# Range, Variance, Standard Deviation and IQR
# --------------------------------------------------

dispersion = {}

print("\n========== DISPERSION ANALYSIS ==========")

for col in variables:

    minimum = df[col].min()
    maximum = df[col].max()

    data_range = maximum - minimum
    variance = df[col].var()
    std_dev = df[col].std()

    q1 = df[col].quantile(0.25)
    q3 = df[col].quantile(0.75)
    iqr = q3 - q1

    cv = (std_dev / df[col].mean()) * 100

    dispersion[col] = {
        "Range": data_range,
        "Variance": variance,
        "Standard Deviation": std_dev,
        "IQR": iqr,
        "CV (%)": cv
    }

    print(f"\nVariable: {col.upper()}")
    print("Minimum:", round(minimum, 2))
    print("Maximum:", round(maximum, 2))
    print("Range:", round(data_range, 2))
    print("Variance:", round(variance, 2))
    print("Standard Deviation:", round(std_dev, 2))
    print("Q1:", round(q1, 2))
    print("Q3:", round(q3, 2))
    print("IQR:", round(iqr, 2))
    print("Coefficient of Variation:", round(cv, 2), "%")


# Compare relative consistency using CV
most_consistent = min(
    dispersion,
    key=lambda x: dispersion[x]["CV (%)"]
)

least_consistent = max(
    dispersion,
    key=lambda x: dispersion[x]["CV (%)"]
)

print("\n========== CONSISTENCY COMPARISON ==========")
print("Most consistent variable:", most_consistent)
print("Least consistent variable:", least_consistent)
print("Interpretation: Lower CV indicates lower relative variability.")


# --------------------------------------------------
# 6. OUTLIER DETECTION USING IQR
# --------------------------------------------------

print("\n========== OUTLIER DETECTION ==========")

for col in variables:

    q1 = df[col].quantile(0.25)
    q3 = df[col].quantile(0.75)
    iqr = q3 - q1

    lower_limit = q1 - 1.5 * iqr
    upper_limit = q3 + 1.5 * iqr

    outliers = df[
        (df[col] < lower_limit) |
        (df[col] > upper_limit)
    ]

    print(f"\n{col.upper()}")
    print("Lower Limit:", round(lower_limit, 2))
    print("Upper Limit:", round(upper_limit, 2))
    print("Number of Outliers:", len(outliers))


# --------------------------------------------------
# 7. CORRELATION ANALYSIS
# --------------------------------------------------

print("\n========== CORRELATION ANALYSIS ==========")

correlation_matrix = df[variables].corr(method="pearson")

print("\nPearson Correlation Matrix:")
print(correlation_matrix.round(3))


def interpret_correlation(value):

    strength = abs(value)

    if strength < 0.20:
        level = "Very weak"
    elif strength < 0.40:
        level = "Weak"
    elif strength < 0.60:
        level = "Moderate"
    elif strength < 0.80:
        level = "Strong"
    else:
        level = "Very strong"

    if value > 0:
        direction = "positive"
    elif value < 0:
        direction = "negative"
    else:
        direction = "no"

    return f"{level} {direction} correlation"


pairs = [
    ("total_bill", "tip"),
    ("total_bill", "size"),
    ("tip", "size")
]

for x, y in pairs:

    value = df[x].corr(df[y])

    print(f"\n{x} vs {y}")
    print("Correlation:", round(value, 3))
    print("Interpretation:", interpret_correlation(value))


# --------------------------------------------------
# 8. VISUALIZATIONS
# --------------------------------------------------

# Histogram
plt.figure(figsize=(8, 5))
sns.histplot(data=df, x="total_bill", bins=20, kde=True)
plt.title("Distribution of Total Bill")
plt.xlabel("Total Bill")
plt.ylabel("Frequency")
plt.tight_layout()
plt.show()


# Boxplot by gender
plt.figure(figsize=(8, 5))
sns.boxplot(data=df, x="sex", y="total_bill")
plt.title("Total Bill by Gender")
plt.xlabel("Gender")
plt.ylabel("Total Bill")
plt.tight_layout()
plt.show()


# Bar chart by day
plt.figure(figsize=(8, 5))
sns.countplot(
    data=df,
    x="day",
    order=["Thur", "Fri", "Sat", "Sun"]
)
plt.title("Number of Transactions per Day")
plt.xlabel("Day")
plt.ylabel("Transactions")
plt.tight_layout()
plt.show()


# Scatter plot: Total Bill vs Tip
plt.figure(figsize=(8, 5))
sns.scatterplot(data=df, x="total_bill", y="tip")
plt.title("Total Bill vs Tip")
plt.xlabel("Total Bill")
plt.ylabel("Tip")
plt.tight_layout()
plt.show()


# Scatter plot: Party Size vs Total Bill
plt.figure(figsize=(8, 5))
sns.scatterplot(data=df, x="size", y="total_bill")
plt.title("Party Size vs Total Bill")
plt.xlabel("Party Size")
plt.ylabel("Total Bill")
plt.tight_layout()
plt.show()


# Correlation heatmap
plt.figure(figsize=(8, 5))
sns.heatmap(
    correlation_matrix,
    annot=True,
    cmap="coolwarm",
    fmt=".2f"
)
plt.title("Correlation Heatmap")
plt.tight_layout()
plt.show()


# --------------------------------------------------
# 9. FINAL SUMMARY
# --------------------------------------------------

print("\n========== FINAL STATISTICAL SUMMARY ==========")

print("1. Dataset contains", len(df), "valid records.")

print(
    "2. Average total bill:",
    round(df["total_bill"].mean(), 2)
)

print(
    "3. Average tip:",
    round(df["tip"].mean(), 2)
)

print(
    "4. Average party size:",
    round(df["size"].mean(), 2)
)

print(
    "5. Highest transaction day:",
    df["day"].value_counts().idxmax()
)

print(
    "6. Most common gender:",
    df["sex"].value_counts().idxmax()
)

bill_tip_corr = df["total_bill"].corr(df["tip"])

print(
    "7. Total bill and tip:",
    interpret_correlation(bill_tip_corr)
)

print("\nAnalysis completed successfully!")
