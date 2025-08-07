import { getAuth, onAuthStateChanged } from 'firebase/auth'
import React, { useEffect, useState } from 'react'

const useAuthState = () => {
    const [loggedIn , setLoggedIn] = useState(false)
    const [checkingState,setChecking] = useState(true)

    useEffect(()=>{
        const auth = getAuth()
        onAuthStateChanged(auth,(user)=>{
            if(user){
                setLoggedIn(true)
            }
            setChecking(false)
        })
    })
  return {loggedIn , checkingState}
}

export default useAuthState
