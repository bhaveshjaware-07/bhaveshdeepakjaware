import tensorflow as tf
from sklearn.metrics import classification_report, confusion_matrix
import numpy as np

def load_and_preprocess():
    """
    Load Fashion MNIST and prepare training, validation, and test data.
    """

    try:
        (X_train, y_train), (X_test, y_test) = (
            tf.keras.datasets.fashion_mnist.load_data()
        )

        # Check dataset
        if len(X_train) == 0 or len(X_test) == 0:
            raise ValueError("Dataset is empty")

        # Normalize pixel values
        X_train = X_train.astype("float32") / 255.0
        X_test = X_test.astype("float32") / 255.0

        # Add channel dimension
        X_train = np.expand_dims(X_train, axis=-1)
        X_test = np.expand_dims(X_test, axis=-1)

        # Split training and validation data
        validation_size = 10000

        X_val = X_train[-validation_size:]
        y_val = y_train[-validation_size:]

        X_train = X_train[:-validation_size]
        y_train = y_train[:-validation_size]

        return X_train, y_train, X_val, y_val, X_test, y_test

    except Exception as e:
        print("Error loading dataset:", e)
        raise
    
def build_cnn(input_shape):
    """
    Define and compile a Convolutional Neural Network.
    """

    if not input_shape or len(input_shape) != 3:
        raise ValueError("Invalid input shape")

    model = tf.keras.Sequential([
        tf.keras.Input(shape=input_shape),

        tf.keras.layers.Conv2D(
            32, (3, 3),
            activation="relu"
        ),

        tf.keras.layers.MaxPooling2D((2, 2)),

        tf.keras.layers.Conv2D(
            64, (3, 3),
            activation="relu"
        ),

        tf.keras.layers.MaxPooling2D((2, 2)),

        tf.keras.layers.Flatten(),

        tf.keras.layers.Dense(
            128,
            activation="relu"
        ),

        tf.keras.layers.Dense(
            10,
            activation="softmax"
        )
    ])

    model.compile(
        optimizer="adam",
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"]
    )

    return model

def train_model(model, X_train, y_train, X_val, y_val):
    """
    Train CNN using training and validation data.
    """

    if len(X_train) == 0 or len(X_val) == 0:
        raise ValueError("Training or validation data is empty")

    model.fit(
        X_train,
        y_train,
        validation_data=(X_val, y_val),
        epochs=5,
        batch_size=128,
        verbose=0
    )

    return model
def evaluate_model(model, X_test, y_test):
    """
    Evaluate CNN performance using test data.
    """

    if len(X_test) == 0:
        raise ValueError("Test dataset is empty")

    # Evaluate model
    test_loss, test_accuracy = model.evaluate(
        X_test,
        y_test,
        verbose=0
    )

    print("\nModel Evaluation Results")
    print("------------------------")
    print("Test Loss:", test_loss)
    print("Test Accuracy:", test_accuracy)

    # Generate predictions
    predictions = model.predict(X_test, verbose=0)

    # Convert probabilities into class labels
    y_pred = np.argmax(predictions, axis=1)

    # Classification report
    print("\nClassification Report:")
    print(
        classification_report(
            y_test,
            y_pred,
            zero_division=0
        )
    )

    # Confusion matrix
    print("\nConfusion Matrix:")
    print(confusion_matrix(y_test, y_pred))

def main():
    try:
        # Load and preprocess dataset
        X_train, y_train, X_val, y_val, X_test, y_test = (
            load_and_preprocess()
        )

        print("Dataset loaded successfully!")
        print("Training data shape:", X_train.shape)
        print("Validation data shape:", X_val.shape)
        print("Testing data shape:", X_test.shape)

        # Build CNN model
        model = build_cnn(X_train.shape[1:])

        # Train CNN model
        model = train_model(
            model,
            X_train,
            y_train,
            X_val,
            y_val
        )

        # Evaluate trained model
        evaluate_model(
            model,
            X_test,
            y_test
        )

    except Exception as e:
        print("Project execution failed:", e)


if __name__ == "__main__":
    main()