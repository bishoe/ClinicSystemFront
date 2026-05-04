import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { LoginPage } from './views/base/Login/Login'
import { AuthProvider, useAuth } from './views/base/Login/auth/AuthContext'
 import React, { Suspense, useEffect } from 'react'
 import { CSpinner, useColorModes } from '@coreui/react'
import { RootState } from 'store'
import { useSelector } from 'react-redux'
import { ToastContainer } from "react-toastify";
//import DefaultLayout from 'layout/DefaultLayout'
import DefaultLayout from './layout/DefaultLayout'
import './scss/style.scss'
import './scss/examples.scss'
import client from './views/ApolloClient/apolloClient'
import { ApolloProvider } from '@apollo/client'

// component منفصل عشان يستخدم useAuth جوه AuthProvider
const AppRoutes: React.FC = () => {
  const { isAuthenticated } = useAuth()

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
        <Route 
        path="/" 
        element={
          isAuthenticated 
            ? <Navigate to="/dashboard" replace /> 
            : <Navigate to="/login" replace />
        } 
      />
      <Route 
        path="*" 
        element={
          isAuthenticated 
            ? <DefaultLayout /> 
            : <Navigate to="/login" replace />
        } 
      />
    </Routes>
  )
}

const App: React.FC = () => {
  const { isColorModeSet, setColorMode } = useColorModes('coreui-free-react-admin-template-theme')
  const storedTheme = useSelector((state: RootState) => state.theme)

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.href.split('?')[1])
    const theme = urlParams.get('theme')?.match(/^[A-Za-z0-9\s]+/)?.[0] || ''
    if (theme) setColorMode(theme)
    if (isColorModeSet()) return
    setColorMode(storedTheme)
  }, [storedTheme, isColorModeSet, setColorMode])

  return (
    <ApolloProvider client={client}> 
                <HashRouter>

      <AuthProvider>

        <Suspense fallback={<div className="pt-3 text-center"><CSpinner color="primary" variant="grow" /></div>}>
          <ToastContainer position="top-center" autoClose={3000} />
          <AppRoutes />
        </Suspense>

      </AuthProvider>
                  </HashRouter>

      </ApolloProvider>
  )
}

export default App