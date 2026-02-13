# Contributing to TabMind

First off, thank you for considering contributing to TabMind! It's people like you that make the open-source community such an amazing place to learn, inspire, and create.

## 🤝 How Can I Contribute?

### Reporting Bugs
This section guides you through submitting a bug report for TabMind. Following these guidelines helps maintainers and the community understand your report, reproduce the behavior, and find related reports.

- **Use a clear and descriptive title** for the issue to identify the problem.
- **Describe the exact steps to reproduce the problem** in as much detail as possible.
- **Provide specific examples** to demonstrate the steps.

### Suggesting Enhancements
This section guides you through submitting an enhancement suggestion for TabMind, including completely new features and minor improvements to existing functionality.

- **Use a clear and descriptive title** for the issue to identify the suggestion.
- **Provide a step-by-step description of the suggested enhancement** in as much detail as possible.
- **Explain why this enhancement would be useful** to most TabMind users.

### Pull Requests
The process is straightforward:

1.  **Fork** the repo on GitHub.
2.  **Clone** the project to your own machine.
3.  **Commit** changes to your own branch.
4.  **Push** your work back up to your fork.
5.  Submit a **Pull Request** so that we can review your changes.

NOTE: Be sure to merge the latest from "upstream" before making a pull request!

## 🛠️ Development Setup

1.  **Clone the repo:**
    ```bash
    git clone https://github.com/yourusername/tabmind-extension.git
    cd tabmind-extension
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Build the extension:**
    ```bash
    npm run build
    ```
4.  **Load in Chrome:**
    *   Go to `chrome://extensions/`
    *   Enable **Developer mode**.
    *   Click **Load unpacked** and select the `dist/` folder.

## 📐 Project Structure

*   `src/`: Source code for the extension.
    *   `components/`: React components.
    *   `services/`: Core logic (AI, Storage, Categorization).
    *   `hooks/`: Custom React hooks.
*   `dist/`: Compiled output (this is what you load into Chrome).
*   `assets/`: Static assets (images, icons).

## 🧪 Testing
Currently, we rely on manual testing. Please ensure you manually verify your changes by loading the unpacked extension in Chrome before submitting a PR.
