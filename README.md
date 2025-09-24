# StratusDeck: The CapRover Command Center

StratusDeck is a visually stunning, minimalist command center for managing one or more CapRover instances. It provides a unified, beautiful, and intuitive interface to oversee server health, manage applications, deploy from a marketplace, and handle configurations. The application is designed with a focus on clarity, efficiency, and visual excellence, transforming routine DevOps tasks into a delightful experience. The core architecture features a responsive sidebar for navigation and a spacious main content area for displaying data through elegant cards, tables, and charts.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/Mundia-Brian/caprover)

## Key Features

-   **Unified Dashboard:** Get a high-level overview of all connected CapRover instances, including server status, total applications, and resource utilization.
-   **Application Management:** View, filter, and search all applications across all servers. Perform quick actions like restarting or scaling.
-   **Server Configuration:** Easily connect and manage your CapRover instances by providing a URL and an app token.
-   **One-Click Marketplace:** Deploy curated applications to any connected server with a simple, form-based flow.
-   **Modern UI/UX:** A clean, minimalist design built with shadcn/ui, featuring smooth animations and a delightful user experience.
-   **Light & Dark Mode:** Switch between themes to suit your preference.

## Technology Stack

-   **Frontend:** React, Vite, React Router, Tailwind CSS
-   **UI Components:** shadcn/ui, Radix UI
-   **State Management:** Zustand
-   **Backend:** Hono on Cloudflare Workers
-   **Icons:** Lucide React
-   **Charts:** Recharts
-   **Animations:** Framer Motion

## Getting Started

Follow these instructions to get a local copy up and running for development and testing purposes.

### Prerequisites

-   [Bun](https://bun.sh/) installed on your machine.
-   A [Cloudflare account](https://dash.cloudflare.com/sign-up).

### Installation

1.  **Clone the repository:**
    ```sh
    git clone https://github.com/your-username/stratusdeck.git
    ```
2.  **Navigate to the project directory:**
    ```sh
    cd stratusdeck
    ```
3.  **Install dependencies:**
    ```sh
    bun install
    ```

### Running in Development Mode

To start the local development server, which includes both the Vite frontend and the Hono backend worker, run:

```sh
bun dev
```

This will start the application, typically on `http://localhost:3000`. The frontend will hot-reload on changes, and the worker will restart automatically.

## Project Structure

-   `src/`: Contains the frontend React application code.
    -   `pages/`: Top-level page components for each view.
    -   `components/`: Reusable React components, including the UI layout and shadcn components.
    -   `lib/`: Utility functions and API client.
    -   `store/`: Zustand store for global state management.
-   `worker/`: Contains the Hono backend code that runs on Cloudflare Workers.
-   `shared/`: TypeScript types and mock data shared between the frontend and the worker.

## Deployment

This project is designed for easy deployment to Cloudflare's global network.

1.  **Login to Wrangler:**
    If you haven't already, authenticate Wrangler with your Cloudflare account:
    ```sh
    bunx wrangler login
    ```

2.  **Deploy the application:**
    Run the deploy script, which will build the frontend and deploy the worker:
    ```sh
    bun run deploy
    ```

Wrangler will handle the entire process and provide you with the URL of your deployed application.

Alternatively, you can deploy directly from your GitHub repository with a single click.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/Mundia-Brian/caprover)

## Contributing

Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

## License

Distributed under the MIT License. See `LICENSE` for more information.