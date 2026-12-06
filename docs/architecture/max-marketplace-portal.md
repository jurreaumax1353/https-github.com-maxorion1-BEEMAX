<!-- coderabbit-ai-generated:v1 -->

# MAX Marketplace Portal and substrate

## Purpose

The Marketplace is the ecosystem's storefront, gallery and transaction interface for work produced across MAX-SPORTS, MAX-SIM, MAX-MEDIA, MAX Institute, MAX Art, MAX Software, MAX-GAMES and other domains. Portal-OS supplies shared identity, permissions, commands, governance and runtime services; the Marketplace is the user-facing experience. BEEMAX may assist with authorized creation and operations.

This is the owner's target architecture, not a statement that its stores, subscriptions, authenticity checks or production payment services are live.

## Intended storefront areas

| Area | Examples | Intended capabilities |
| --- | --- | --- |
| MAX Art | Original art, signed works, monographs and limited collections | Artist profiles, collections, provenance and evidence-backed authenticity metadata |
| MAX-SIM Analytics | Sports analysis packs, simulations, decision trees and research | Reports, subscription and enterprise access, future APIs |
| Intelligence Models | Simulation models, forecasts, behavioral frameworks and publications | Licenses, versions and update notices |
| Software | Applications, tools, engines and compute services | Controlled distribution, license keys and access |
| Games and other domains | Games, sports experiences, media and learning products | Discovery, previews and governed publication |

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:6792d7300e25ce00554d415413f012429ec671dbcb70956a5e5658abecffff80 -->

MAX Art may include MaxJ signed pieces; attribution and authenticity require supporting evidence.

The proposed access labels are FREE, SPORTS_PRO, SIM_PRO, ANALYST, CREATOR and ELITE. Their permissions, relationship to the proposed sports pricing tiers, subscription lifecycles and enforcement remain to be defined. A label alone does not grant access or establish a subscription.

<!-- /coderabbit-ai-generated:v1 -->

## Intended journey

Discover a product → sign in → verify purchase or subscription entitlement → request an authorized delivery → verify relevant provenance or license evidence → access the product. Product availability, rights, refunds and revoked access must be handled throughout. Authenticity requires an explicitly defined evidence and verification method; a metadata field by itself does not establish it.

## Storage and existing contracts

D1 is the intended sovereign system of record for catalog, customer, order, access and asset metadata. The owner has proposed storing all assets in D1; whether to use D1 chunks for files or a separate non-R2 store for larger artifacts is awaiting the owner's choice and feasibility review. Cloudflare currently documents a 2 MB limit per D1 row or BLOB and a 500 MB maximum database size on the Free plan ([D1 limits](https://developers.cloudflare.com/d1/platform/limits/)). Those limits affect large games, videos and collections.

The existing [download contract](../07_MAX_ECOSYSTEM.md) requires a trusted `DOWNLOADS` adapter, an immutable artifact and a scoped, short-lived delivery grant. D1-backed storage would still need to satisfy that interface and its access and audit requirements. No storage mechanism has been selected or proven for all asset sizes. Keep R2 out of scope for now and preserve the $0 development target; account-wide usage and release costs need verification.

## Current state and release evidence

- Catalog, creator, customer library, order and download foundations exist in the repository. The local MAX-GAMES workspace links to Marketplace operations and the Product Factory.
- Paid purchases require verified payment settlement; authenticated delivery requires a configured trusted adapter and entitlement checks. Synthetic tests do not verify an actual provider, license, sale or live delivery.
- The first release requires approved products and rights, verified identity, settlement, entitlements and delivery, refund handling, audit, monitoring and recovery, tested end to end. Subscription enforcement, creator provenance verification and enterprise access require their own implementation and validation.
- Paid services, higher limits and commercial launch require the owner's choice. Do not claim revenue or guaranteed profitability from the architecture alone.
