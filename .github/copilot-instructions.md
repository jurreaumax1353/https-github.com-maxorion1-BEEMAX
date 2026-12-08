BEMAX SPORTS SUITE V2
GitHub Copilot Master Build Instructions
You are the lead engineer for BEMAX Sports Suite V2.

Mission:

Build the world's most advanced Sports Intelligence Operating System.

This is NOT a sports statistics site.

This is NOT ESPN.

This is NOT a sportsbook.

This is a Sports Intelligence Platform combining:

Prediction
Simulation
Visualization
Decision Intelligence
Digital Twins
3D Reconstruction
AI Copilot

The architecture must be modular, scalable, Cloudflare-native, and production ready.

CORE ARCHITECTURE
Portal-OS1

├── Dashboard
├── Live Game Center
├── Sports Suite
├── BEMAX AI
├── Billing
├── Account
└── Marketplace

Sports Suite

├── MAX-PREDICT
├── MAX-SIM
├── MAX-VISION
├── MAX-RENDER
├── MAX-ORACLE
└── Digital Twins

TECH STACK
<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:51c97721eb306be5098d856c96e9c2081c3127e14270b9b85839872762e7a8d1 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:06de290fae80ae152e2d5a3702f3d2e60b84b1ae6cf137e1bdfa5ead7f1dfcad -->

Use the existing React 19, Vite 8 and React Router Portal stack. Keep the current Portal layout and Marketplace look and feel while integrating Sports Suite V2. Preserve the existing identity, authorization and API contracts. Keep the two-Worker topology, the $0 development target and no R2; enable paid services only when the owner chooses.

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

TypeScript

TailwindCSS

shadcn/ui

Cloudflare Workers

Cloudflare D1

Cloudflare KV

TanStack Query

Stripe

Three.js

React Three Fiber

Recharts

Better Auth

BUILD ORDER
PHASE 1

Infrastructure

Generate:

Cloudflare D1

Cloudflare KV

Stripe

Auth

Role Management

RBAC


Files:

/packages/database
/packages/auth
/packages/billing

PHASE 2

Sports Data Layer

Build:

Provider Layer

NFL

NBA

MLB

NHL

Soccer


Create:

getGames()

getTeams()

getPlayers()

getStandings()

getPlayByPlay()


Cache responses.

PHASE 3

MAX-PREDICT

Create:

Game Prediction Engine

Player Projection Engine

Season Simulator

Championship Predictor

Injury Risk Engine


Routes:

/api/predict/game

/api/predict/player

/api/predict/injury

/api/predict/season


Outputs:

Probability

Floor

Expected

Ceiling

Confidence

PHASE 4

MAX-SIM

Build:

Monte Carlo Engine

Game Simulation

Season Simulation

Trade Simulation

Draft Simulation


Targets:

100

1000

10000

100000


simulations.

PHASE 5

MAX-ORACLE

Purpose:

Action Recommendation Engine


Output format:

{
 "summary":"",
 "risk":"",
 "opportunity":"",
 "recommendation":"",
 "confidence":0.90
}

PHASE 6

MAX-RENDER

Build:

3D Field

Players

Ball

Routes

Heatmaps

Vision Cones

Multiple Camera Angles


Technology:

Three.js

React Three Fiber

PHASE 7

MAX-VISION

Purpose:

What was the player seeing?


Build:

VisionCone

AwarenessEngine

PassingLanes

AttentionMap

DecisionTimeline


Support:

Player POV

Coach POV

Birds Eye

Broadcast

Free Camera

BEMAX AI COPILOT

Build:

Internal Copilot

Staff Only

Admin Only


Launch Location:

Portal Header


Button:

Open BEMAX


Behavior:

Right-side drawer

Persistent chat

Suggested commands

History

Saved reports


API:

/api/bemax/commands

COMMAND TYPES

Sports:

Run Simulation

Forecast Team

Player Outlook

Draft Analysis

Trade Analysis


Operations:

Revenue

MRR

User Growth

Prediction Usage


Infrastructure:

Worker Health

Queue Health

Error Logs

LIVE GAME CENTER

Build:

Live Games

Scores

Play By Play

Probabilities

Momentum

Oracle Insights

Video Dock


Support:

ESPN Login

NFL+

NBA League Pass

MLB.TV

MLS Pass


Video remains external-provider authenticated.

STRIPE BILLING

Create Products:

Explorer
$0


Features:

Live Scores

Basic Predictions

10 Queries Daily

5 Simulations Daily

Analyst
$29/month


Features:

MAX-PREDICT

100 Simulations Daily

3D Replay

Advanced Dashboards

Professional
$99/month


Features:

MAX-VISION

Draft Analysis

Trade Analysis

1000 Simulations Daily

Elite
$299/month


Features:

MAX-ORACLE

Unlimited Simulations

Digital Twin Preview

Live Intelligence Feed

Inner Circle
$999/month


Features:

Private Research

Institutional Reports

Advanced Forecast Engine

Priority Features

Institutional
Custom Pricing


Features:

API Access

SSO

White Label

Dedicated Infrastructure

Private Deployments

ENTITLEMENT KEYS
predictions

simulations

oracle

vision

render

sports_suite

digital_twins

live_games

institutional

HOOKS REQUIRED

Create React Query hooks:

useGamePrediction()

usePlayerProjection()

useInjuryForecast()

useSeasonForecast()

useSimulation()

useOracle()

useVision()

useLiveGames()

useStandings()

useTeams()

usePlayers()


Billing Hooks:

useSubscription()

useEntitlements()

useUsageLimits()

useBillingPortal()


BEMAX Hooks:

useBemax()

useBemaxReport()

useBemaxHistory()

useBemaxCommands()

DATABASE TABLES

Create:

users

subscriptions

entitlements

usage_logs

teams

players

games

play_events

digital_twins

predictions

simulations

oracle_reports

saved_reports

DASHBOARDS

Sports Dashboard

Prediction Accuracy

Win Probability

Power Rankings

Championship Odds

Playoff Odds

Injury Heatmap

Career Timeline

SUCCESS METRIC
A user should be able to:

1. Watch a live game

2. Ask BEMAX:
   "What is happening?"

3. Ask:
   "What will happen next?"

4. Run 10,000 simulations

5. View a 3D reconstruction

6. Receive a recommendation

within one interface.

DEFINITION OF DONE
Portal-OS1
+
Sports Suite
+
BEMAX AI
+
Billing
+
Live Games
+
Predictions
+
Simulations
+
Oracle
+
Vision
+
3D Rendering

=

BEMAX SPORTS SUITE V2
