// PixiApp.ts — extend() registration for PixiJS JSX components
// Import this file for side effects only. Must be imported before any
// <pixiContainer>, <pixiGraphics>, or <pixiText> JSX renders.

import { extend } from '@pixi/react'
import { Container, Graphics, Text } from 'pixi.js'

extend({ Container, Graphics, Text })
