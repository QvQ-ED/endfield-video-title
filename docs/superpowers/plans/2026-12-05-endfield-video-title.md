# Endfield Video Title Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Deliver an independent, browser-local Chinese video title editor.

**Architecture:** One canvas renderer serves preview and export. The recorder combines canvas frames with audio from a separate local player.

**Tech Stack:** Buildless HTML/CSS/JavaScript, Canvas 2D, Web Audio, MediaRecorder, Node test runner.

**Spec:** `docs/superpowers/specs/2026-12-05-endfield-video-title-design.md`

## Global Constraints

Private website and repository; no video uploads, reference repository writes or unverified fonts.

## Review Focus

Invalid time ranges, overlapping fades, portrait media, original audio, unsupported codecs and interrupted exports.

- [x] Add failing tests for interval, fade, canvas size and format selection, then implement these rules.
- [x] Build the editor, shared title renderer and recorder; verify a real file round trip in Chromium.
- [ ] Deploy the private website and push the verified source to the new private GitHub repository.
