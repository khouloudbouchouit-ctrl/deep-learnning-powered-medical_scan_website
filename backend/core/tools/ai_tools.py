import numpy as np
import cv2
import os

os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0"

from tensorflow.keras.models import load_model
from ..models import Doctor
from django.conf import settings

# Construct the absolute path to the model file
MODEL_PATH = os.path.join(settings.BASE_DIR, "core", "tools", "Ai_model2.keras")

# Optional: Lazy loading the model to avoid loading during management commands
_model = None


def get_model():
    global _model
    if _model is None:
        _model = load_model(MODEL_PATH)
    return _model


CLASS_NAMES = ["Normal", "Pneumonia", "Lung_Opacity"]


def apply_clahe(image):
    """Apply CLAHE contrast enhancement"""
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    return clahe.apply(image)


def preprocess_image(image):
    """
    image: should be a Django InMemoryUploadedFile or image bytes
    returns: preprocessed image array ready for model
    """
    if hasattr(image, "read"):  # if it's an uploaded file
        image = image.read()

    img_array = np.frombuffer(image, np.uint8)
    img = cv2.imdecode(img_array, cv2.IMREAD_GRAYSCALE)

    # Apply same preprocessing as training
    img = apply_clahe(img)
    img = cv2.resize(img, (224, 224))  # Must match model's expected input
    img = img.astype("float32") / 255.0  # Normalize pixel values
    img = np.expand_dims(img, axis=(0, -1))  # Add batch and channel dimensions
    return img


def ai_scan(image, confidence_threshold=0.7):
    """
    Uses the AI model to predict the class of the image.
    """
    model = get_model()
    preprocessed = preprocess_image(image)
    prediction = model.predict(preprocessed)[0]  # Get the first prediction
    predicted_idx = np.argmax(prediction)
    predicted_class = CLASS_NAMES[predicted_idx]
    confidence = float(np.max(prediction))

    # Handle low confidence predictions
    if confidence < confidence_threshold:
        predicted_class = "Uncertain"

    has_problem = predicted_class not in ["Normal", "Uncertain"]
    print(predicted_class, confidence)

    return (
        "Ai_Model",
        predicted_class,
        f"{predicted_class} (Confidence: {confidence:.2f})",
    )


def suggest_doctor(a, b):
    return Doctor.objects.first()
