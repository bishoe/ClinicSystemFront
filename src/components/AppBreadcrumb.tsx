import React from 'react'
import { useLocation } from 'react-router-dom'
import routes from '../routes'
import { CBreadcrumb, CBreadcrumbItem } from '@coreui/react'

// 1. Expand the interface to allow for extra properties like 'element' or 'exact'
// and use 'any' for the extra stuff so we don't have to define every React component type.
interface Route {
  path: string;
  name: string;
  exact?: boolean;
  element?: any; 
}
 
const AppBreadcrumb = () => {
   
  const currentLocation = useLocation().pathname
  
 
  const validRoutes = (routes as (Route | undefined)[]).filter(
    (route): route is Route => !!route && !!route.name
  )

 
  const getRouteName = (pathname: string, routes: Route[]): string | false => {
    const currentRoute = routes.find((route) => route.path === pathname)
    return currentRoute ? currentRoute.name : false
  }

  // const getBreadcrumbs = (location: string) => {
  //   const breadcrumbs: { pathname: string; name: string; active: boolean }[] = []

  //   location.split('/').reduce((prev, curr, index, array) => {
  //     const currentPathname = `${prev}/${curr}`
  //     const routeName = getRouteName(currentPathname, validRoutes)
      
  //     console.log(`checking: "${currentPathname}" → name: ${routeName}`)

  //     if (routeName) {
  //       breadcrumbs.push({
  //         pathname: currentPathname,
  //         name: routeName,
  //         active: index + 1 === array.length,
  //       })
  //     }
  //     return currentPathname
  //   }, '')

  //   return breadcrumbs
  // }
const getBreadcrumbs = (location: string) => {
  const breadcrumbs: { pathname: string; name: string; active: boolean }[] = []

  // امسح الـ /admin من الأول لأنه wrapper بس
  const parts = location.split('/').filter(Boolean) // يشيل الـ empty strings

  parts.reduce((prev, curr, index) => {
    const currentPathname = `${prev}/${curr}`
    const routeName = getRouteName(currentPathname, validRoutes)

    if (routeName) {
      breadcrumbs.push({
        pathname: currentPathname,
        name: routeName,
        active: index + 1 === parts.length,
      })
    }
    return currentPathname
  }, '')

  return breadcrumbs
}
  const breadcrumbs = getBreadcrumbs(currentLocation)
 
 
  return (
    <CBreadcrumb className="my-0">
      <CBreadcrumbItem href="/">Home</CBreadcrumbItem>
      {breadcrumbs.map((breadcrumb, index) => (
        <CBreadcrumbItem
          {...(breadcrumb.active ? { active: true } : { href: breadcrumb.pathname })}
          key={index}
        >
          {breadcrumb.name}
        </CBreadcrumbItem>
      ))}
    </CBreadcrumb>
  )
}

export default React.memo(AppBreadcrumb)