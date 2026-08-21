import { Navigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";


function ProtectedRoute({ children, allowedRoles = [] }) {

    const {
        isAuthenticated,
        user
    } = useAuth();


    // =========================================================
    // NOT AUTHENTICATED
    // =========================================================

    if (!isAuthenticated) {

        return (
            <Navigate
                to="/login"
                replace
            />
        );

    }


    // =========================================================
    // ROLE CHECK
    // =========================================================

    if (
        allowedRoles.length > 0 &&
        !allowedRoles.includes(user?.role)
    ) {

        return (
            <Navigate
                to="/unauthorized"
                replace
            />
        );

    }


    // =========================================================
    // AUTHENTICATED + AUTHORIZED
    // =========================================================

    return children;

}


export default ProtectedRoute;