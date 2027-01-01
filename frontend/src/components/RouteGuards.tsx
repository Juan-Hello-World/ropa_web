import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function GuestOnlyRoute(){
    const {session, isAdmin} = useAuth();
    if (session){
        return <Navigate to={isAdmin ? '/admin' : '/'} replace/>;
    }
    return <Outlet/>;
}

export function AdminAccessRoute(){
    const {session, isAdmin} = useAuth();

    //Si se inicio sesión pero no es admin, se devuelve al customer a la tienda
    if (session && !isAdmin){
        return <Navigate to="/catalogo" replace/>;
    }
    //Si es muestra AdminLogin o si es ROLE_ADMIN
    return <Outlet/>;
}

export function ProtectedRoute(){
    const {session} = useAuth();
    if (!session){
        return <Navigate to="/login" replace/>;
    }
    return <Outlet/>;
}