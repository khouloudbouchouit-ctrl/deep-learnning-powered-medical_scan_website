# MedScan AI – AI‑Driven Lung Disease Classification & Laboratory Platform

**Bachelor’s Thesis Project**  
University of Abdelhamid Mehri - Constantine 2  
Faculty of NTIC, Department of IFA (Computer Science)

**Authors:** Mouatsi Moudjib Errahmane, Chebil Abderrahmane, Bouchout Basmala Khouloud  
**Supervisor:** Dr. Rayene Meghlaoui

---

## 📌 Global Idea of the Website

**MedScan AI** is a web‑based laboratory platform that bridges the gap between patients and early lung disease detection.  
It allows users to:

- **Book laboratory appointments** (test type, date, time)  
- **Upload chest X‑ray scans** for immediate AI analysis  
- **Receive AI‑generated diagnostic reports** (Normal / Pneumonia / Lung Opacity)  
- **Access premium features** including priority scheduling and detailed scan results  
- **Manage their profile** and view appointment history

The platform is designed for both **patients** (self‑service) and **laboratory staff** (admin panel to manage appointments, upload official results, and oversee AI reports).  
By integrating a custom deep‑learning model, MedScan AI helps detect lung abnormalities early – when treatment is most effective.

---

## 🧠 Detailed Discussion of the AI Model

### 1. Problem Definition
Chest X‑rays are the most common first‑line imaging for lung diseases, but manual reading is time‑consuming and subject to human error.  
Our model automatically classifies X‑rays into **three classes**:

- **Normal** – healthy lung  
- **Pneumonia** – bacterial/viral infection  
- **Lung Opacity** – other abnormalities (e.g., fluid, scarring, early tumours)

### 2. Dataset
- **Source:** Kaggle (public chest X‑ray dataset)  
- **Total images:** 22,133 grayscale images  
- **Class distribution:**

| Class        | Number of Images |
|--------------|------------------|
| Normal       | 10,192           |
| Pneumonia    | 5,929            |
| Lung Opacity | 6,012            |

> ⚠️ The dataset was moderately imbalanced. We addressed this with **intelligent augmentation** (see preprocessing).

### 3. Preprocessing Steps
- **Resizing:** all images → 224×224 pixels  
- **Grayscale conversion** (single channel, shape = 224×224×1)  
- **CLAHE** (Contrast Limited Adaptive Histogram Equalization) – enhances local contrast, making lung structures more visible  
- **Normalization:** pixel values scaled to [0, 1]  
- **Data augmentation** (only on minority classes to balance the dataset):
  - Random rotation up to ±10°
  - Width/height shift up to 5%
  - Zoom up to 5%
- **Stratified split:** 60% train, 20% validation, 20% test (preserving class ratios)

### 4. Model Architecture (Custom CNN)

We designed a **4‑convolutional‑block** CNN instead of using a pre‑trained model (like VGG19 or ResNet) to keep the model lightweight, fast, and interpretable.  
The architecture balances depth with strong regularisation – crucial for medical imaging.

| Layer Block | Details                                                                 |
|-------------|-------------------------------------------------------------------------|
| **Conv Block 1** | Conv2D (32 filters, 3×3, ReLU, L2=0.0001) → MaxPooling (2×2)          |
| **Conv Block 2** | Conv2D (64 filters, 3×3, ReLU, L2=0.0001) → BatchNorm → Dropout(0.3) → MaxPooling |
| **Conv Block 3** | Conv2D (128 filters, 3×3, ReLU, L2=0.0001) → BatchNorm → Dropout(0.3) → MaxPooling |
| **Conv Block 4** | Conv2D (256 filters, 3×3, ReLU, L2=0.0001) → BatchNorm → Dropout(0.4) → MaxPooling |
| **Fully Connected** | Flatten → Dense(128, ReLU, L2=0.001) → Dropout(0.5)                   |
| **Output**         | Dense(3, softmax)                                                      |

**Why this design?**  
- Progressive filter increase (32→256) captures hierarchical features (edges → textures → complex patterns).  
- **L2 regularisation** and **dropout** prevent overfitting, especially with a moderately sized dataset.  
- **Batch normalisation** accelerates convergence and stabilises training.  
- Total **6.8 million parameters** – about 21× fewer than VGG19, yet achieving comparable accuracy.

### 5. Training Hyperparameters

| Parameter               | Value                                      |
|-------------------------|--------------------------------------------|
| Optimizer               | Adam (learning rate = 0.0005)              |
| Loss function           | Sparse Categorical Crossentropy            |
| Batch size              | 16                                         |
| Epochs                  | 30 (with early stopping)                   |
| Early stopping          | Patience = 5 (on validation loss)          |
| ReduceLROnPlateau       | Factor = 0.1, patience = 2                 |
| Hardware                | Kaggle GPU T4×2 + local GTX 1650 (4GB VRAM)|
| Training time           | ≈37 seconds per epoch (25 effective epochs)|

### 6. Results & Performance

#### Accuracy & Loss Curves
- Final **validation accuracy: 95.78%**  
- Validation loss: 0.212  
- The model converged early (epoch 25) with no signs of overfitting (training and validation curves stay close).

#### Confusion Matrix (on test set)

| Actual \ Predicted | Normal | Pneumonia | Lung Opacity |
|--------------------|--------|-----------|--------------|
| Normal             | 94%    | 1%        | 5%           |
| Pneumonia          | 2%     | 96%       | 2%           |
| Lung Opacity       | 4%     | 2%        | 94%          |

#### Per‑Class Metrics (Precision / Recall / F1)

| Class        | Precision | Recall | F1‑Score |
|--------------|-----------|--------|----------|
| Normal       | 0.94      | 0.94   | 0.94     |
| Pneumonia    | 0.96      | 0.96   | 0.96     |
| Lung Opacity | 0.94      | 0.94   | 0.94     |

> 📊 **Overall accuracy = 95.78%** , F1‑score (macro) = 0.95, AUC > 0.98.

#### Comparison with Existing Models

| Model                        | Accuracy | F1‑Score | Parameters | Training time/epoch |
|------------------------------|----------|----------|------------|----------------------|
| Deep‑Chest (VGG19+CNN)       | 98.05%   | 0.984    | ~138M      | high                 |
| ResNet50                     | 93.06%   | 0.927    | ~25M       | moderate             |
| Lung‑Xception (pediatric)    | 95.06%   | 0.942    | ~22M       | moderate             |
| **Our Model (Custom CNN)**   | **95.78%** | **0.957** | **6.8M**   | **37s/epoch**        |

**Key takeaway:** Our model offers **clinical‑grade accuracy** with **far fewer parameters** and **faster training** – making it suitable for deployment on modest hardware (e.g., a laptop with a GTX 1650).

### 7. Discussion & Clinical Relevance

- **Strengths:**  
  - High sensitivity for pneumonia (96% recall) – critical because missing pneumonia can be life‑threatening.  
  - Low false‑positive rate (only 2% of normal cases are misclassified as pneumonia).  
  - Lightweight enough to run inference in real time on a standard web server.

- **Limitations:**  
  - Slight confusion between “Normal” and “Lung Opacity” (5% of normals are flagged as opacity). This is a conservative trade‑off to avoid missing any real abnormality.  
  - Dataset is moderately sized; a larger, multi‑centre dataset would improve generalisation.

- **Future improvements:**  
  - Incorporate clinical metadata (age, smoking history, symptoms) alongside images.  
  - Add a lesion‑highlighting heatmap (Grad‑CAM) to show *why* the model made a decision.  
  - Extend to more diseases (tuberculosis, COVID‑19, early‑stage lung cancer).

---

## 🛠️ Tech Stack (Website)

| Layer          | Technology                              |
|----------------|-----------------------------------------|
| Frontend       | Next.js 18, Tailwind CSS                |
| Backend        | Django + Django REST Framework          |
| Database       | PostgreSQL                              |
| AI Model       | TensorFlow / Keras (custom CNN)         |
| Deployment (local)| Node.js server, VS Code, Git           |

---

## 🚀 How to Run the Project (Quick Start)

1. **Clone the repository**  
   ```bash
   git clone https://github.com/khouloudbouchouit-ctrl/deep-learnning-powered-medical_scan_website.git
