import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
from sklearn.metrics import silhouette_score

RANDOM_STATE = 42
FEATURES = ["Avg_Credit_Limit", "Total_Credit_Cards", "Total_Visits", "Total_calls_made"]


# ---------------------------------------------------------------------------
# 1. Load dataset
# ---------------------------------------------------------------------------
def load_dataset(file_path):
    """Load the customer CSV file."""
    df = pd.read_csv(file_path)
    df.columns = df.columns.str.strip()
    print(f"Loaded dataset with shape {df.shape}")
    return df


# ---------------------------------------------------------------------------
# 2. Preprocess data
# ---------------------------------------------------------------------------
def preprocess_data(data):
    """Clean, engineer Total_Visits, and scale the features.

    Returns
    -------
    features : DataFrame of unscaled clustering features (for interpretation)
    scaled   : ndarray of standardized features (for clustering)
    """
    df = data.copy()

    # Handle missing values (drop rows with missing values in required columns)
    required = ["Avg_Credit_Limit", "Total_Credit_Cards",
                "Total_visits_bank", "Total_visits_online", "Total_calls_made"]
    print("Missing values per column:\n", df[required].isna().sum(), "\n")
    df = df.dropna(subset=required).reset_index(drop=True)

    # Combine bank and online visits
    df["Total_Visits"] = df["Total_visits_bank"] + df["Total_visits_online"]

    features = df[FEATURES].copy()

    # Standardize so every feature has equal weight (credit limit is on a far larger scale)
    scaler = StandardScaler()
    scaled = scaler.fit_transform(features)

    print("Preprocessed feature summary:")
    print(features.describe().round(2), "\n")
    return features, scaled


# ---------------------------------------------------------------------------
# 3. Determine optimal number of clusters
# ---------------------------------------------------------------------------
def determine_optimal_clusters(data, k_range=range(2, 11)):
    """Elbow method + silhouette scores. Returns the k with the best silhouette."""
    inertias, silhouettes = [], []

    for k in k_range:
        km = KMeans(n_clusters=k, n_init=10, random_state=RANDOM_STATE)
        labels = km.fit_predict(data)
        inertias.append(km.inertia_)
        silhouettes.append(silhouette_score(data, labels))
        print(f"k={k:2d} | inertia={km.inertia_:10.2f} | silhouette={silhouettes[-1]:.4f}")

    fig, axes = plt.subplots(1, 2, figsize=(12, 4))
    axes[0].plot(list(k_range), inertias, "o-")
    axes[0].set_title("Elbow Method")
    axes[0].set_xlabel("Number of clusters (k)")
    axes[0].set_ylabel("Inertia")

    axes[1].plot(list(k_range), silhouettes, "o-", color="darkorange")
    axes[1].set_title("Silhouette Score")
    axes[1].set_xlabel("Number of clusters (k)")
    axes[1].set_ylabel("Silhouette score")
    plt.tight_layout()
    plt.show()

    best_k = list(k_range)[int(np.argmax(silhouettes))]
    print(f"\nBest k by silhouette score: {best_k}")
    return best_k


# ---------------------------------------------------------------------------
# 4. Apply K-Means
# ---------------------------------------------------------------------------
def apply_kmeans(data, n_clusters):
    """Fit K-Means, report inertia and silhouette score."""
    model = KMeans(n_clusters=n_clusters, n_init=10, random_state=RANDOM_STATE)
    labels = model.fit_predict(data)

    print(f"\nK-Means with k={n_clusters}")
    print(f"Inertia          : {model.inertia_:.2f}")
    print(f"Silhouette score : {silhouette_score(data, labels):.4f}")
    return model, labels


# ---------------------------------------------------------------------------
# 5. Visualize clusters (PCA)
# ---------------------------------------------------------------------------
def visualize_clusters(data, labels, n_clusters, model=None):
    """Project to 2D with PCA and plot the clusters."""
    pca = PCA(n_components=2, random_state=RANDOM_STATE)
    coords = pca.fit_transform(data)
    var = pca.explained_variance_ratio_

    plt.figure(figsize=(8, 6))
    scatter = plt.scatter(coords[:, 0], coords[:, 1], c=labels,
                          cmap="viridis", s=35, alpha=0.8)
    if model is not None:
        centers = pca.transform(model.cluster_centers_)
        plt.scatter(centers[:, 0], centers[:, 1], c="red", marker="X",
                    s=250, edgecolor="black", label="Centroids")
        plt.legend()
    plt.colorbar(scatter, label="Cluster")
    plt.xlabel(f"PC1 ({var[0]:.1%} variance)")
    plt.ylabel(f"PC2 ({var[1]:.1%} variance)")
    plt.title(f"Customer Segments (K-Means, k={n_clusters}) - PCA View")
    plt.tight_layout()
    plt.show()


# ---------------------------------------------------------------------------
# 6. Cluster statistics
# ---------------------------------------------------------------------------
def display_cluster_statistics(data, labels, n_clusters):
    """Profile each cluster using the ORIGINAL (unscaled) features."""
    df = data.copy()
    df["Cluster"] = labels

    summary = df.groupby("Cluster").agg(
        Customers=("Cluster", "size"),
        Avg_Credit_Limit=("Avg_Credit_Limit", "mean"),
        Total_Credit_Cards=("Total_Credit_Cards", "mean"),
        Total_Visits=("Total_Visits", "mean"),
        Total_calls_made=("Total_calls_made", "mean"),
    ).round(2)
    summary["Share_%"] = (summary["Customers"] / len(df) * 100).round(1)

    # Rank clusters by credit limit to give them a starting label (for k=3)
    if n_clusters == 3:
        order = summary["Avg_Credit_Limit"].sort_values(ascending=False).index
        names = dict(zip(order, ["High-Value", "Moderate-Value", "Low-Value"]))
        summary.insert(0, "Segment", summary.index.map(names))

    print("\nCluster profiles (original scale):")
    print(summary.to_string())

    # Compare each cluster to the overall average for easy interpretation
    overall = df[FEATURES].mean()
    relative = (summary[FEATURES] / overall).round(2)
    print("\nCluster mean relative to overall mean (1.0 = average):")
    print(relative.to_string())

    # Bar chart of relative values
    relative.plot(kind="bar", figsize=(9, 5))
    plt.axhline(1, color="gray", linestyle="--")
    plt.title("Cluster Profile vs. Overall Average")
    plt.ylabel("Ratio to overall mean")
    plt.xticks(rotation=0)
    plt.tight_layout()
    plt.show()

    return summary


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
def main():
    file_path = "Credit Card Customer Data.csv"  # <-- update to your path

    raw = load_dataset(file_path)
    features, scaled = preprocess_data(raw)

    best_k = determine_optimal_clusters(scaled)

    model, labels = apply_kmeans(scaled, best_k)
    visualize_clusters(scaled, labels, best_k, model)
    display_cluster_statistics(features, labels, best_k)


if __name__ == "__main__":
    main()