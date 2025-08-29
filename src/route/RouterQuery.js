import { useLocation } from "react-router-dom";
import queryString from "query-string";
import SingleVto from '../pages/PageVto'
import CatalogueVto from '../pages/CatalogueVto'
import PageNotFound from "../pages/PageNotFound";

function RouterQuery() {
  const { c, m, sin, accessKey , lang} = queryString.parse(useLocation().search);

  if (c && !m) {
    // Renderizza il componente ComponentA se l'URL contiene solo il parametro c
    return <CatalogueVto c={c} />;
  } else if (c && m) {
    // Renderizza il componente ComponentB se l'URL contiene sia i parametri c e m
    return <SingleVto c={c} m={m} s={sin} accessKey={accessKey} lang={lang} />;
  } else {
    // Altrimenti, gestisci l'URL in modo diverso
    return <PageNotFound />;
  }


}

export default RouterQuery;