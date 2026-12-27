# Jev Form Filler

Jev Form Filler is a browser extension for job applications, speaker proposals and every other form that asks the same questions. It builds a profile from pages you already have, such as GitHub, LinkedIn or your portfolio. Then it fills forms from that profile, and you check the result before you submit.

## What it does

- Imports details from LinkedIn, X, GitHub, your portfolio and other pages
- Suggests a profile that you review and edit before saving
- Fills a form from the toolbar button or the right-click menu
- Works inside embedded application forms, such as Ashby
- Attaches the right saved file, such as a resume or cover letter
- Undoes a fill without touching anything you edited afterwards

## How it works

Jev is a decision model from TypeSafe. It does not write text. It picks from choices. So the extension collects facts from your sources and asks Jev which fact fits each field. Low-confidence answers are left blank, and questions that need new writing are left to you.

There is no server of mine in the middle. Your profile and files stay in extension storage. The profile and the form labels go straight to TypeSafe when you fill a form, but file contents are never sent. Passwords and fields identified as financial or identity details are skipped.

## Good to know

It runs in Chrome and Edge as an unpacked extension, and you need your own TypeSafe API key, which can cost money to use. Checkboxes, radio buttons and custom upload widgets are not supported yet. It never submits a form for you. If you also use Jev Reader, the two share one key.
