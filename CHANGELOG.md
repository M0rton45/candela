# Changelog

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Add an exit tile that ends the game when reached

## [0.2.0] - 2026-12-15

_Win game condition_

### Added

- Add win game condition and random spawn end postition (v0.2.0)

### Fixed

- **map**
  - Pick random exit from w walls instead of fixed rows

## [0.1.0] - 2026-10-21

_Movement: movement, walls, turns, first level_

### Added

- Draw static letter grid on canvas
- Move player with arrow keys and WASD
- Block player movement at walls
- Count turns for moves and waiting
- Parse level map from text
- Read player start (@) from map
- Load first level from text file

## [0.2.0] - 2026-12-13

Finish of the game

## Added

- Choose an exit (`>`) at a random position on the right edge
- Alert with victory message
- Block game actions after winning