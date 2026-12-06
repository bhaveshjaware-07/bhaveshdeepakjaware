import numpy as np
import tensorflow as tf
from sklearn.metrics import classification_report, confusion_matrix  # For evaluating results

def load_and_preprocess():
    """Purpose: load MNIST, normalize, reshape, one-hot encode, and split."""
    (X_train, y_train), (X_test, y_test) = tf.keras.datasets.mnist.load_data()

    # Edge case checks
    if len(X_train) == 0 or len(X_test) == 0:
        raise ValueError("Dataset is empty")
    if len(X_train) != len(y_train) or len(X_test) != len(y_test):
        raise ValueError("Images and labels have different lengths")

    # Normalize pixel values to the range 0-1
    X_train = X_train.astype("float32") / 255.0
    X_test = X_test.astype("float32") / 255.0

    # Add channel dimension: (28, 28) -> (28, 28, 1)
    X_train = np.expand_dims(X_train, axis=-1)
    X_test = np.expand_dims(X_test, axis=-1)

    # One-hot encode labels for categorical cross-entropy
    y_train = tf.keras.utils.to_categorical(y_train, 10)
    y_test = tf.keras.utils.to_categorical(y_test, 10)

    # Reserve the last 10,000 training images for validation
    validation_size = 10000
    X_val, y_val = X_train[-validation_size:], y_train[-validation_size:]
    X_train, y_train = X_train[:-validation_size], y_train[:-validation_size]

    return X_train, y_train, X_val, y_val, X_test, y_test

def build_cnn(input_shape):
    """Purpose: define and compile the CNN digit classifier."""
    if not input_shape or len(input_shape) != 3:
        raise ValueError("Invalid input shape")

    model = tf.keras.Sequential([
        tf.keras.Input(shape=input_shape),

        # Feature extraction
        tf.keras.layers.Conv2D(32, (3, 3), activation="relu"),
        tf.keras.layers.MaxPooling2D((2, 2)),
        tf.keras.layers.Conv2D(64, (3, 3), activation="relu"),
        tf.keras.layers.MaxPooling2D((2, 2)),

        # Classification
        tf.keras.layers.Flatten(),
        tf.keras.layers.Dense(128, activation="relu"),
        tf.keras.layers.Dropout(0.3),
        tf.keras.layers.Dense(10, activation="softmax"),
    ])

    model.compile(
        optimizer="adam",
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )
    return model
def train_model(model, X_train, y_train, X_val, y_val):
    """Purpose: train the CNN and report validation accuracy and loss per epoch."""
    if len(X_train) == 0 or len(X_val) == 0:
        raise ValueError("Training or validation data is empty")

    history = model.fit(
        X_train,
        y_train,
        validation_data=(X_val, y_val),
        epochs=3,
        batch_size=128,
        verbose=0,
    )

    print("\nTraining Progress")
    print("-----------------")
    for epoch in range(len(history.history["loss"])):
        print(
            f"Epoch {epoch + 1}: "
            f"loss={history.history['loss'][epoch]:.4f}, "
            f"accuracy={history.history['accuracy'][epoch]:.4f}, "
            f"val_loss={history.history['val_loss'][epoch]:.4f}, "
            f"val_accuracy={history.history['val_accuracy'][epoch]:.4f}"
        )

    return model
def evaluate_model(model, X_test, y_test):
    """Purpose: measure performance on unseen data and print metrics to the console."""
    if len(X_test) == 0:
        raise ValueError("Test dataset is empty")

    test_loss, test_accuracy = model.evaluate(X_test, y_test, verbose=0)

    print("\nModel Evaluation Results")
    print("------------------------")
    print("Test Loss:", test_loss)
    print("Test Accuracy:", test_accuracy)

    # Convert probabilities and one-hot labels to class labels
    predictions = model.predict(X_test, verbose=0)
    y_pred = np.argmax(predictions, axis=1)
    y_true = np.argmax(y_test, axis=1)

    print("\nClassification Report:")
    print(classification_report(y_true, y_pred, zero_division=0))

    print("\nConfusion Matrix:")
    print(confusion_matrix(y_true, y_pred))
def main():
    """Purpose: run load -> build -> train -> evaluate."""
    try:
        X_train, y_train, X_val, y_val, X_test, y_test = load_and_preprocess()

        print("Dataset loaded successfully!")
        print("Training data shape:", X_train.shape)
        print("Validation data shape:", X_val.shape)
        print("Testing data shape:", X_test.shape)

        model = build_cnn(X_train.shape[1:])
        model = train_model(model, X_train, y_train, X_val, y_val)
        evaluate_model(model, X_test, y_test)

    except Exception as e:
        print("Project execution failed:", e)


if __name__ == "__main__":
    main()