# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML/CSS/JS in a single index.html, hosted on GitHub Pages. Uploads go to a Google Apps Script web app that saves files into the host's Google Drive folder. No build step, no framework.

## Users

Guests at a small winter-break house party: the host's old high school friends, home for break. A chill night of hanging out, music and a kitchen crowd. They open the page from a QR code or a group-chat link, on their own phones, usually in a dim room, sometimes a drink in hand, and sometimes the next morning. Their job: send the photos they took tonight to the host in as few taps as possible.

The host (Abigail) is a secondary user: she sets up the page per event and collects the files from Drive.

## Product Purpose

Collect everyone's photos from one night into one place, at full quality, without anyone installing an app, signing in, or sending files one by one over text. Success is most guests contributing, including a second wave the next morning.

## Positioning

Unlike a shared album or a guest-photo app, this is one page made by the host for this night: no accounts, no feed, no product chrome. The photos are being gathered for something the host will make from them later; guests are not told what (see Brand Commitments).

## Operating Context

- Reached by scanning a printed or on-screen QR code (`?poster` view), or by a link in a group chat.
- Mobile Safari and Chrome on phones; iOS photo picker; often dim light.
- Uploads take seconds to minutes; guests must keep the page open until their photos finish.
- The page is reused per event by editing an event name and host name.

## Capabilities and Constraints

- Choose one or many photos from the phone's library or camera; each uploads automatically, two at a time, with retries.
- Optional name field so the host can credit contributors (remembered on the device).
- Live count of photos sent so far and how many people sent them.
- Duplicate photos from the same phone are skipped.
- States: not connected, sending, sent, some failed (retry), already sent, uploads closed.
- Originals are kept at full resolution with their metadata.
- Consent: guests are told photos go to a private folder and they can ask the host to remove any.
- `?demo` simulates uploads; `?poster` shows a full-screen QR code.

## Brand Commitments

- Keep the 3D-room purpose a surprise. The guest page does not mention 3D, splats, models or reconstruction.
- It should feel like something Abigail made herself and would put in her portfolio, not a product.
- Not corporate or app-like; not kitschy or try-hard (no heavy film or camera props).
- The first version (red safelight darkroom, centered generic form, pill button) was rejected as vibe-coded and is an anti-reference.

## Evidence on Hand

No real party photos yet. Inspiration: a TikTok of candid, flash-lit friend photos from one night collaged edge to edge. Demo mode uses synthetic images, labelled as demo.

## Product Principles

1. Two taps from scan to sending. Nothing stands between a guest and the picker.
2. It belongs to this night and these people, not to a platform.
3. Tell guests plainly what happens to their photos.
4. Reward contributing: seeing your photo land, and seeing the count grow.

## Accessibility & Inclusion

Readable in a dim room on a phone at arm's length: strong contrast, large tap targets, no reliance on color alone for upload state.
