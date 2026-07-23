# PrankLab

PrankLab is a collection of interactive browser-based prank experiences built with HTML, CSS and JavaScript.

I built this project as a fun way to experiment with browser interactions, animations, timed events and different UI states. Each prank creates a convincing scenario inside the browser without actually changing or accessing anything on the user's device.

## Live Demo

https://giftsforyou-teal.vercel.app/

## About the Project

The idea behind PrankLab is simple: choose a prank, customize a few details and share the experience with a friend.

Instead of using separate pages for every prank, the project handles different scenarios through JavaScript and URL parameters. This made it a useful project for practicing dynamic UI behavior while keeping everything on the frontend.

## Available Pranks

### Hacking Alert

A simulated device takeover with progress indicators, command-line activity, network messages and a lock-screen style interface.

### Midnight Meeting

A fake online meeting where participants gradually join and the situation becomes increasingly strange.

### Focus Calibration

A simple-looking focus test that waits for the right moment before revealing the prank.

### System Update

A full-screen fake system update with progress states and believable delays.

### Browser Guard Scan

A simulated browser security scan that displays different scanning and warning states.

### Remote Console

A terminal-inspired diagnostic screen with continuously changing system messages.

### Identity Check

A fake verification process that keeps the user inside a looping identity check.

### Network Speed Test

A simulated internet speed test that starts normally before turning into a prank.

## Built With

- HTML
- CSS
- JavaScript

No framework or external backend is required for the main experience.

## Project Structure

```text
PrankLab/
├── assets/
├── index.html
├── styles.css
├── script.js
└── README.md
```

### `index.html`

Contains the main page structure and interface.

### `styles.css`

Handles the visual design, responsive layout, animations and prank-specific UI states.

### `script.js`

Contains the main application logic, prank interactions, timers and URL parameter handling.

### `assets/`

Stores the supporting assets used by the project.

## How Shared Links Work

PrankLab can use URL parameters to pass information into a prank.

For example:

```text
?p=hacker&n=friend&d=normal&m=Please%20wait
```

These parameters can be used to control values such as the selected prank and some of the text shown during the experience.

## Running Locally

Clone the repository:

```bash
git clone https://github.com/mahamudul-hasan7/PrankLab.git
```

Move into the project folder:

```bash
cd PrankLab
```

Since this is a frontend project, you can open:

```text
index.html
```

directly in a browser.

You can also serve the folder using a local development server or XAMPP/Apache.

## Safety

PrankLab is made for harmless entertainment and frontend experimentation.

All prank effects are simulated inside the browser. The project does not access the user's files, passwords, camera, microphone or other private device data.

The fake security warnings, scans, system messages and hacking-style screens are only visual effects.

## What I Practiced

While building this project, I worked with:

- DOM manipulation
- JavaScript event handling
- Timers and delayed interactions
- URL query parameters
- Dynamic content
- CSS animations and transitions
- Full-screen browser experiences
- Responsive interface design
- Managing multiple UI states in one project

## Why I Built It

I wanted to build something different from a typical portfolio or CRUD project.

PrankLab gave me a chance to focus more on interaction and timing — figuring out how small visual details, delays and state changes can make a browser experience feel convincing.

It was also a good exercise in organizing multiple interactive experiences inside a relatively small vanilla JavaScript project.

## Future Improvements

There are a few things I'd like to improve over time:

- Add more prank scenarios
- Improve mobile responsiveness
- Make prank customization more flexible
- Add better link generation and sharing
- Improve animations and transitions
- Refine the existing prank experiences

## Author

**Mahamudul Hasan**

CSE Student and aspiring software developer.

---

This project is intended for harmless entertainment and learning purposes.
