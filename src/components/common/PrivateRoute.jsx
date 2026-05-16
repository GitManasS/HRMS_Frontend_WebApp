import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import MGWorksShell from "../../mgworks/components/layout/MGWorksShell";

const PrivateRoute = ({ element: Element, withShell = true, ...rest }) => {
  const auth = sessionStorage.getItem("token");
  const location = useLocation();

  if (!auth) {
    const redirect = encodeURIComponent(`${location.pathname}${location.search || ""}`);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  const content = <Element {...rest} />;
  return withShell ? <MGWorksShell>{content}</MGWorksShell> : content;
};

export default PrivateRoute;
