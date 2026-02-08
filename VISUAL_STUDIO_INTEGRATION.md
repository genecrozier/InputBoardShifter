# Visual Studio C++ Integration Guide

This guide explains how to host the React frontend (which we just built into the `dist/public` folder) using a C++ application in Visual Studio.

## Prerequisites

1.  **Visual Studio 2022** (or newer) with "Desktop development with C++" installed.
2.  **vcpkg** (Recommended) or manual installation of a C++ HTTP library.
    *   *We will use `cpp-httplib` for this example as it is a single-header library and very easy to set up.*

## Step 1: Create the Project

1.  Open Visual Studio.
2.  Create a new **Console App** project.
3.  Name it `IndustrialControlApp`.

## Step 2: Add the Web Server Library

We need a way for C++ to talk to the web browser.

1.  Download `httplib.h` from [yhirose/cpp-httplib](https://github.com/yhirose/cpp-httplib).
2.  Copy `httplib.h` into your project folder.
3.  In Visual Studio, right-click "Header Files" -> Add -> Existing Item -> Select `httplib.h`.

## Step 3: Copy Frontend Files

1.  Go to your Visual Studio project directory (where your `.vcxproj` file is).
2.  Create a folder named `wwwroot`.
3.  Copy the **contents** of the `dist/public` folder (from this Replit project) into `wwwroot`.
    *   Structure should look like:
        ```text
        IndustrialControlApp/
        ├── IndustrialControlApp.cpp
        ├── httplib.h
        └── wwwroot/
            ├── index.html
            └── assets/
                ├── index-xxxxx.js
                └── index-xxxxx.css
        ```

## Step 4: C++ Implementation

Replace the contents of your main `.cpp` file with this code. This sets up a simple server that:
1.  Serves the UI files.
2.  Provides a mock API endpoint for the frontend to fetch data (simulating your CAN bus data).

```cpp
#include <iostream>
#include <string>
#include <thread>
#include "httplib.h" // Make sure this file is in your project

// LOCATION OF YOUR FRONTEND FILES
// Ensure this path matches where you copied the 'dist/public' folder
const char* WWW_ROOT = "./wwwroot"; 

int main() {
    httplib::Server svr;

    // 1. SERVE STATIC FILES (The React App)
    // -------------------------------------
    auto ret = svr.set_mount_point("/", WWW_ROOT);
    if (!ret) {
        std::cerr << "Could not mount " << WWW_ROOT << ". Make sure the folder exists!" << std::endl;
        return 1;
    }

    // 2. API ENDPOINTS (Communication with Frontend)
    // ---------------------------------------------
    
    // Example: Frontend asking for board status
    svr.Get("/api/status", [](const httplib::Request&, httplib::Response& res) {
        // In a real app, you would read from your CAN bus class here
        std::string json_response = R"(
            {
                "system_status": "ONLINE",
                "can_bus_load": 34.2,
                "active_nodes": 11
            }
        )";
        res.set_content(json_response, "application/json");
    });

    // Example: Frontend sending a command (e.g., change phase shift)
    svr.Post("/api/command", [](const httplib::Request& req, httplib::Response& res) {
        // Parse command from req.body
        std::cout << "Received command: " << req.body << std::endl;
        
        // Send command to CAN bus...
        
        res.set_content("{\"status\":\"OK\"}", "application/json");
    });

    // 3. START SERVER
    // ---------------
    std::cout << "Industrial Control Server starting at http://localhost:8080" << std::endl;
    std::cout << "Press Ctrl+C to stop." << std::endl;
    
    svr.listen("0.0.0.0", 8080);

    return 0;
}
```

## Step 5: Run

1.  Press **F5** to build and run.
2.  Open your web browser and go to `http://localhost:8080`.
3.  You should see the React interface.

## Notes on Integration

*   **CAN Bus**: You will need to spin up a separate thread in C++ to handle CAN bus communication (using PCAN-Basic, Kvaser, or SocketCAN libraries) so it doesn't block the web server.
*   **Shared State**: Use a thread-safe data structure to share data between your CAN thread and the HTTP server callbacks.
