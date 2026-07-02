# 🎓 HomeworkHelper

**HomeworkHelper** is a multilingual, AI-powered educational tutor designed for school learners in South Africa. The application takes homework questions in any language and explains the answers in the learner's selected local language AND in English, with explanations customized according to the learner's grade level.

Powered by the state-of-the-art **Gemini 2.5 Flash** model, HomeworkHelper automatically structures explanations, incorporates culturally relevant South African examples (using Rands, local names, places, and animals), and provides supportive, encouraging guidance to foster learning.

---

## ✨ Features

- **Multilingual Support**: Supports all 11 official South African languages plus French and Portuguese:
  - *isiZulu, isiXhosa, Sesotho, Setswana, Sepedi, Afrikaans, Xitsonga, SiSwati, Tshivenda, isiNdebele, English, French, Portuguese*.
- **Grade-Tailored Explanations**: Content complexity auto-adjusts based on the selected grade bracket:
  - **Grade 1–3**: Simple vocabulary, playful tone, short sentences.
  - **Grade 4–6**: Plain sentences, clear definitions.
  - **Grade 7–9**: Structured, logical, step-by-step explanations.
  - **Grade 10–12**: Deep academic detail with formal terms.
- **South African Examples**: Automatically references Rands (R), local places (e.g., Soweto, Kruger National Park), local animals (e.g., springboks, lions), and South African names (e.g., Sipho, Lerato).
- **Interactive Sidebar Settings**: Quick settings to select language, subject, grade level, toggle English translations, and clear history.
- **Dynamic Examples**: Practical example questions that change dynamically with the selected subject.
- **Dual Explanation Boxes**: Displays explanations in native language in a **blue left-bordered box** and English in a **grey left-bordered box**.
- **Responsive Layout**: Designed to adjust beautifully across desktop, tablet, and mobile browsers.
- **Chat History**: Persists questions and answers across the session with expandable logs.

---

## 🔑 How to Get a Gemini API Key

1. Visit the [Google AI Studio Console](https://aistudio.google.com/).
2. Log in with your Google Account.
3. Click the **"Get API key"** button at the top left.
4. Click **"Create API key"** (either in a new project or an existing one).
5. Copy your API Key. Keep it safe and never share it publicly!

---

## 💻 Local Setup & Installation

### Prerequisites
- Python 3.9, 3.10, or 3.11 installed.
- Pip (Python Package Installer) installed.

### Steps
1. **Clone the Repository**
   ```bash
   git clone <your-repository-url>
   cd homework-helper
   ```

2. **Create a Virtual Environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set Up Environment Variables**
   Create a `.env` file in the root directory and add your API Key:
   ```env
   GEMINI_API_KEY=your_actual_api_key_here
   ```

5. **Run the Streamlit App**
   ```bash
   streamlit run app.py
   ```
   The app will automatically open in your default browser at `http://localhost:8501`.

---

## 🐳 Deploying to Google Cloud Run

To host your app globally on Google Cloud Run on port `8080`, follow these simple steps using the Google Cloud SDK (`gcloud`):

### 1. Initialize Google Cloud SDK
Ensure you have the `gcloud` CLI installed and authenticated:
```bash
gcloud auth login
gcloud config set project YOUR_PROJECT_ID
```

### 2. Build and Deploy
Run the following command in the root folder. Google Cloud Build will package your container using the provided `Dockerfile` and deploy it instantly:
```bash
gcloud run deploy homeworkhelper \
    --source . \
    --port 8080 \
    --allow-unauthenticated \
    --set-env-vars="GEMINI_API_KEY=your_actual_api_key_here" \
    --region europe-west2
```
Once deployed, Cloud Run will provide a secure, HTTPS-enabled public URL for your application!

---

## 🚀 CI/CD Automated Deployments

A complete GitHub Actions pipeline is pre-configured in `.github/workflows/deploy.yml` for automated production deployments.

### How to set up GitHub Actions deployment:
1. In your GitHub repository, navigate to **Settings** > **Secrets and variables** > **Actions**.
2. Create the following repository secrets:
   - `GCP_PROJECT_ID`: Your Google Cloud Project ID.
   - `GCP_SA_KEY`: The JSON key of a Google Service Account with `Cloud Run Admin`, `Storage Admin`, and `Artifact Registry Administrator` roles.
   - `GEMINI_API_KEY`: Your Gemini API Key to inject into the production environment.
3. Every time you push changes to the `main` or `master` branch, GitHub Actions will automatically rebuild the Docker image and deploy it live to Google Cloud Run!

---

## 📱 Responsive & Device Sizing Note

The application UI utilizes custom CSS and responsive layouts to remain completely responsive across various device sizes:
- **Mobile Devices**: Sidebars automatically collapse into drawers, text scales down dynamically, and custom bordered boxes collapse to make optimal use of horizontal space.
- **Tablets & iPads**: Grids scale elegantly to display active explanations, allowing multi-column configuration to stay tidy.
- **Desktops & Wide Displays**: Employs generous paddings, maximum content constraints (`max-w-7xl`), and structured layout components to keep elements dense, beautiful, and extremely readable.
