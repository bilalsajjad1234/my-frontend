import React from 'react'
import { Navigate } from 'react-router'
import { Outlet } from 'react-router'
import useAuthState from '../Hooks/useAuthState'
import Spinner from './Spinner'

const PrivateRoute = () => {

    const {loggedIn , checkingState } = useAuthState()

    if(checkingState){
        return <Spinner />
    }

 
  return loggedIn ? <Outlet /> : <Navigate to='/signin' />
}

export default PrivateRoute
