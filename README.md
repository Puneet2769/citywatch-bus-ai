# Urban Bus Command

Dashboard Design Description

Build a modern Urban Bus Intelligence admin dashboard for a city-wide public transport monitoring system.

The dashboard is used by a city transport administrator to monitor a fleet of buses equipped with cameras, GPS and AI-based road/traffic detection.

Overall layout

Use a dark left sidebar and a light main workspace.

The layout should feel like a professional government command-and-control system, but modern, clean and easy to understand. Avoid making it look like a generic SaaS dashboard.

Left Sidebar

The sidebar should remain fixed on the left.

At the top:

🚍 Urban Bus Intelligence

Below it, navigation items:

 Dashboard

 Live Fleet

 Events

 Traffic

 Infrastructure

 Analytics

At the bottom, include:

 Admin profile

 Current administrative area

 Settings

 Logout

The currently selected section should be visually highlighted.

Main Dashboard

At the top of the main area:

Urban Bus Intelligence

Subtitle:

City Transport Monitoring System

On the top-right show:

 Current city/area

 Admin role

 Notification icon

 Profile

Below the header, show four important statistics:

Active Buses

100

Active Alerts

24

Road Issues

18

Traffic Hotspots

7

These should be clean cards with large numbers and small descriptions.

Main Map Area

The largest and most important part of the dashboard should be a live GIS map.

The map represents the city/administrative area.

Show bus locations as small bus markers.

Example:

CN533

CN321

CN217

Each bus marker should move later when connected to the real-time simulator.

Clicking a bus should open a small information popup containing:

 Bus Serial Number

 Driver

 Conductor

 Current Route

 Current Location

 Current Speed

 Trip Number

 Today's completed trips

 Today's fare collection

 Start time

 Expected end time

 Camera status

 GPS status

For example:

CN533

Route: R-12
Driver: Raj Kumar
Conductor: Amit
Speed: 34 km/h
Trip: 3/5
Camera: Online
GPS: Online

The map should support zooming, panning and filtering.

Map Event Markers

The same map should also display detected events.

Use different visual markers for different event categories:

 Pothole

 Damaged road

 Missing divider

 Missing zebra crossing

 Damaged/missing traffic sign

 Waterlogging

 Traffic congestion

 Pedestrian safety event

 Other road hazards

When an event marker is clicked, show:

Event Type

Detected By: CN533
Time: 10:42 AM
Location: exact GPS location
AI Confidence: 87%
Verification Score: 91%
Status: Unverified

The important idea is that the administrator can immediately understand what happened, which bus detected it, where it happened and when it happened.

Right/Bottom Alert Panel

Alongside or underneath the map, include a Recent Alerts section.

Example:

Recent Alerts

🔴 Pothole detected
CN533 · 10:42 AM
Road X

🟠 Traffic congestion detected
CN321 · 10:47 AM
Y Junction

🟡 Waterlogging detected
CN217 · 11:02 AM
Z Road

Each alert should be clickable.

Clicking an alert should focus the map on that location and open the event details.

Important Dashboard Concept

The dashboard should visually communicate that the system does not blindly trust a single AI detection.

For every road problem, show a Verification Score.

For example:

Pothole #P102

Detected by: 6 buses

AI Confidence: 87%

Verification Score: 93%

Status: Verified

The verification score should increase when multiple independent buses detect the same problem at approximately the same location.

This should be visually represented in the event details and alerts.

Design Style

Use:

 Professional dark navy sidebar

 Light gray/white main workspace

 Clean cards

 Rounded corners

 Subtle shadows

 Clear typography

 Minimal animations

 Professional GIS/map appearance

 Status badges

 Clear warning colors for different alert severities

The interface should feel like a real city operations dashboard, not a student project.

Do not overcrowd the screen.

The map should be the visual centerpiece because the primary purpose of the dashboard is to understand what is happening across the city's bus fleet geographically.

Initial Prototype Data

For the first version, use realistic mock data.

Create approximately:

 10–20 buses

 Several routes

 Different bus locations

 Several road issue detections

 Several traffic alerts

 Different verification scores

 Different alert severities

The data should be structured so that later it can easily be replaced with a real backend/API.

For now, everything can be simulated.

Most important visual hierarchy

The dashboard should essentially communicate this within a few seconds:

How many buses are operating? → Where are they? → What are they detecting? → Which problems are important? → Which problems have been verified?

The first screen should therefore prioritize:

Statistics → Live City Map → Alerts → Event Details

and not bury the map under unnecessary charts or menus

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://citywatch-bus-ai.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/5e4a5096-cd22-4552-9574-e57fa3c1cb31).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
