import {   JSX, LazyExoticComponent } from 'react'

export type RoutesType = {
  path: string
  layout: string
  component: JSX.Element | LazyExoticComponent<() => JSX.Element>
  name?: string
  icon?: JSX.Element
}
