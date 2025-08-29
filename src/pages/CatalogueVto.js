import { useEffect, useState } from "react";

import { getStorage, ref, getMetadata } from "firebase/storage";

import { db } from "../data/base";
import { doc, getDoc, collection, query, where, getDocs, limit, updateDoc } from "@firebase/firestore";

import { occhialeConverter } from "../modello/Occhiale";
import { tagliaConverter } from "../modello/Taglia";
import { modelloConverter } from "../modello/Modello";
import { brandConverter } from "../modello/Brand";
import { lineaConverter } from "../modello/Linea";
import { tagConverter } from "../modello/Tag";
import styles from "../asset/css_master/SingleVto.module.css";
import { useLocation } from "react-router-dom";
import Form from "../component/Form";
import GlassesCard from "../component/GlassesCard";
import FilterModal from "../component/FilterModal";
import CatalogueCover from "../component/CatalogueCover";
import Footer from "../component/Footer";
import { setBrandColors } from "../Utils/constant";

function CatalogueVto(props) {
  const c = props.c;

  // filtraggio
  const [filteredGlasses, setFilteredGlasses] = useState([]);

  const [brandData, setVtoDataBrand] = useState();

  const [brandRef, setBrandRef] = useState();

  const [dataConsumption, setConsumption] = useState(null);
  const [consumptionDocRef, setConsumptionDocRef] = useState(null)
  const [visualizzatore3D, setVisualizzatoreDoc] = useState(null);

  const [listCatalogue, setListCatalogue] = useState([]);
  const [listOfGlasses, setListOfGlasses] = useState([]);
  const [filterIsOpen, setFilterIsOpen] = useState(false);

  //AGGIUNTA DI ACCESSKEY PER ACCEDERE A PAGINE CON ISPUBLIC=FALSE
  const location = useLocation();
  // Estrai il parametro accessKey dall'URL
  const queryParams = new URLSearchParams(location.search);
  const accessKeyParam = queryParams.get("accessKey");
  // Definisci lo stato per gestire se mostrare anche gli occhiali con isPublic=false
  const [showAllGlasses, setShowAllGlasses] = useState(false);

  const [formIsOpen, setFormIsOpen] = useState(false);
  const [contactFormRefExists, setContactFormRefExists] = useState(false);
  const [formContent, setFormContent] = useState(null);
  // Funzione per aprire e chiudere il Form
  const toggleFormModal = () => {
    setFormIsOpen((prev) => !prev);
  };


  const storage = getStorage();

  async function getDocConsuption(glassesList, consuptionDoc) {
    var totSize = 0;

    for (const glasses of glassesList) {
      const imgRef = ref(storage, glasses.url_image);
      try {
        const metadata = await getMetadata(imgRef);
        totSize = totSize + metadata.size / (1024 * 1024);
      } catch (error) {
        //console.log(error);
      }
    }

    const data = new Date();
    const bandWidth = consuptionDoc.data();
    bandWidth.bandwidth_webVto.map((consuption) => {
      if (consuption.month === data.getMonth() + 1) {
        consuption.bandwidth_month += totSize;
      }
    });

    await updateDoc(consumptionDocRef, bandWidth)
  }

  useEffect(() => {
    if (dataConsumption !== null && listOfGlasses.length !== 0) {
      getDocConsuption(listOfGlasses, dataConsumption)
    }

  }, [dataConsumption, listOfGlasses])

  const [brandsData, setBrandsData] = useState([]);
  const [isClicked, setIsClicked] = useState(false);

  useEffect(() => {
    // Altre istruzioni del useEffect
  }, [brandsData]);

  // ACCESSKEY PER ACCEDERE A PAGINE CON ISPUBLIC=FALSE
  // Se è uguale a TRUE settiamo il nostro parametro a TRUE e non FALSE
  useEffect(() => {
    if (accessKeyParam === "true") {
      setShowAllGlasses(true);
    }
  }, [accessKeyParam]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const brandRefd = doc(db, "Brand", c).withConverter(brandConverter);
        const docBrand = await getDoc(brandRefd);

        // //console.log("form", docBrand.data());

        // Se esiste facciamo vedere il bottone
        if (docBrand.data().contactFormRef) {
          setContactFormRefExists(true);

          // Ottieni il riferimento al documento `ARShadesForm` tramite `contactFormRef`
          const arShadesFormRef = doc(db, "ARShadesForm", docBrand.data().contactFormRef);
          const arShadesFormDoc = await getDoc(arShadesFormRef);

          // Aggiungi l'ID al contenuto del form
          if (arShadesFormDoc.exists()) {
            setFormContent({ id: arShadesFormDoc.id, ...arShadesFormDoc.data() });
          }
        }

        //console.log('brand', docBrand.data().nome_brand, 'isPublic:', docBrand.data().isPublic);

        const consumptionDocRef = doc(
          db,
          "Contatori_Brand",
          docBrand.data().data_consumption
        );
        const consuption = await getDoc(consumptionDocRef);
        setConsumption(consuption);
        setConsumptionDocRef(consumptionDocRef)
        setBrandRef(brandRefd);

        const visualizzatori3D = collection(db, "Visualizzatori3D");
        const querySnapshot = query(
          visualizzatori3D,
          where("brand", "==", c),
          limit(1)
        );

        const visualizzatoreDoc = await getDocs(querySnapshot);
        setVisualizzatoreDoc(visualizzatoreDoc.docs[0].data().id);

        setVtoDataBrand(docBrand.data());
        
        // Imposta i colori del brand se sono disponibili
        if (docBrand.data().catalogsPageStyle) {
          //console.log("Impostazione colori da Firebase:", docBrand.data().catalogsPageStyle);
          // Controllo specifico per vedere i valori originali
          if (docBrand.data().catalogsPageStyle.primary_color && 
              docBrand.data().catalogsPageStyle.secondary_color) {
            document.documentElement.style.setProperty(
              '--primary-color', 
              docBrand.data().catalogsPageStyle.primary_color
            );
            document.documentElement.style.setProperty(
              '--secondary-color', 
              docBrand.data().catalogsPageStyle.secondary_color
            );
            
          
          } else {
            setBrandColors(docBrand.data().catalogsPageStyle);
          }
        }
        
        let lineListCatalogue = [];
        let loadListOfGlasses = [];

        const linePromises = docBrand
          .data()
          .listaRefsLinea.map(async (brandLine) => {
            const lineRefFB = await getDoc(
              brandLine.withConverter(lineaConverter)
            );
            let listaOcchialiLinea = [];

            const glassesPromises = lineRefFB
              .data()
              .listaRefsOcchiale.map(async (glasses) => {
                const glassesRefFB = await getDoc(
                  glasses.withConverter(occhialeConverter)
                );
                let sizeGlasses = [];
                let tagList = [];

                const badgePromises = glassesRefFB
                  .data()
                  .lista_categorie.map(async (tag) => {
                    const tagRefFB = await getDoc(
                      tag.withConverter(tagConverter)
                    );
                    tagList.push(tagRefFB.data());
                  });

                const sizePromises = glassesRefFB
                  .data()
                  .lista_taglie.map(async (size) => {
                    const sizeRefFB = await getDoc(
                      size.withConverter(tagliaConverter)
                    );
                    let modelList = [];

                    const modelPromises = sizeRefFB
                      .data()
                      .listaRefModels.map(async (model) => {
                        const modelRefFB = await getDoc(
                          model.withConverter(modelloConverter)
                        );
                        modelList.push(modelRefFB.data());
                      });

                    await Promise.all(modelPromises);
                    let sizeModel = sizeRefFB.data();
                    sizeModel.listaModelli = modelList;
                    sizeGlasses.push(sizeModel);
                  });

                await Promise.all(sizePromises);
                let glasseLine = glassesRefFB.data();
                glasseLine.listaCategorieObj = tagList;
                glasseLine.listaTaglieOBJ = sizeGlasses;
                listaOcchialiLinea.push(glasseLine);
                loadListOfGlasses.push(glasseLine);


              });

            await Promise.all(glassesPromises);
            let lineData = lineRefFB.data();
            lineData.listaOcchiali = listaOcchialiLinea;
            return lineData;
          });

        lineListCatalogue = await Promise.all(linePromises);

        //console.log("lineList", lineListCatalogue);

        setListCatalogue(lineListCatalogue, loadListOfGlasses);


        var validGlassesLoad = []
        loadListOfGlasses.map((occhiale) => { if (occhiale.isValidGlasses()) validGlassesLoad.push(occhiale) })

        validGlassesLoad.sort((a, b) => {
          // Prima ordina per priority
          const priorityComparison = a.priority - b.priority;

          // Se le priorità sono diverse, restituisci il risultato della loro differenza
          if (priorityComparison !== 0) {
            return priorityComparison;
          }

          // Se le priorità sono uguali, ordina per lastUpdate in ordine decrescente (più recente prima)
          // Confronta le date come oggetti Date
          const dateA = new Date(a.lastUpdate);
          const dateB = new Date(b.lastUpdate);
          return dateA - dateB;
        });

        setListOfGlasses(validGlassesLoad);
        //console.log('TOTALI', validGlassesLoad);

        // FILTRIAMO E VEDIAMO SE ALL'INTERNO DEL CATALOGO CI SIA UN OCCHIALE ALMENO CON UNO STATO 'IN PUBBLICAZIONE' O 'PUBBLICATO'
        const filtered = validGlassesLoad.filter(occhiale => {
          return occhiale.stato === 'In Pubblicazione' || occhiale.stato === 'Pubblicato' || occhiale.stato === 'Rev. Cliente' || occhiale.stato === 'Rev. Spaarkly' || occhiale.stato === 'Rev. Modellista';
        });
        setFilteredGlasses(filtered);
        //console.log('FILTRATI', filtered);

      } catch (error) {
        //console.log(error);
      }
    };

    fetchData();
  }, [c]);

  const handleModalClose = () => {
    // setFilterIsOpen(false);
  };

  return (
    <>
      {filterIsOpen && (
        <div
          className={styles["modal-backdrop-filter"]}
          onClick={handleModalClose}
        ></div>
      )}

      {/* Modale per il form */}
      {formIsOpen && formContent && (
        <div className={styles["modal-backdrop-form"]} onClick={toggleFormModal}>
          <div
            className={styles["modal-content-form"]}
            onClick={(e) => e.stopPropagation()} // Previene la chiusura quando si clicca all'interno
          >
            <button onClick={toggleFormModal} className={styles["close-button-form"]}>
              &times;
            </button>
            <Form formContent={formContent} nomeCatalogo={brandData?.nome_brand} />
          </div>
        </div>
      )}

      <div className={styles["wrapper-catalogue"]}>
        {filterIsOpen && <FilterModal isVisible={filterIsOpen}></FilterModal>}

        {/* Form in alto se formCallToActionPosition è impostato su 'top' */}
        {contactFormRefExists && formContent && !formContent.isFormInModal && formContent.formCallToActionPosition === 'top' && (
          <div
            className={`${styles["form-standalone"]}`}
            style={{
              marginTop: window.innerWidth <= 768 ? '30%' : '15%',
              marginBottom: '20px',
              padding: window.innerWidth <= 768 ? '20px 15px' : '30px 40px',
              boxShadow: window.innerWidth <= 768 ? '0 4px 8px rgba(0, 0, 0, 0.2)' : '0 8px 16px rgba(0, 0, 0, 0.3)',
            }}
          >
            <Form formContent={formContent} nomeCatalogo={brandData?.nome_brand} />
          </div>
        )}

        <div className={styles["catalogue_container"]}>
          {brandData && (
            <>
              {brandData.isPublic || showAllGlasses ? (
                <>
                  <CatalogueCover brandData={brandData} />

                  {/* Pulsante "Call to Action" in alto della pagina se `modalCallToActionPosition` è "top" */}
                  {contactFormRefExists && formContent && formContent.isFormInModal && formContent.modalCallToActionPosition === "top" && (
                    <div className={styles["button-container-top"]}>
                      <button
                        onClick={toggleFormModal}
                        className={styles["open-form-button"]}
                      >
                        {formContent.modalCallToAction || ""}
                      </button>
                    </div>
                  )}

                  <div
                    className={styles["line-container"]}
                    style={{
                      marginTop: formContent 
                        ? (formContent.isFormInModal 
                            ? (formContent.modalCallToActionPosition === "top" ? '-85px' : '120px')
                            : (formContent.formCallToActionPosition === "top" ? '85px' : '120px'))
                        : '120px', // valore predefinito quando formContent non esiste
                    }}
                  >
                    {(brandData.isPublic ? filteredGlasses : listOfGlasses).map((glasses, indexTwo) => (
                      <div className={styles["line-grid-item"]} key={indexTwo}>
                        <GlassesCard
                          glasses={glasses}
                          catalogue={c}
                          visualizzatore3D={visualizzatore3D}
                          brandData={brandData}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Form in basso se formCallToActionPosition è impostato su 'bottom' */}
                  {contactFormRefExists && formContent && !formContent.isFormInModal && formContent.formCallToActionPosition === 'bottom' && (
                    <>
                      <div
                        className={`${styles["form-standalone"]}`}
                        style={{
                          marginTop: '20px',
                          padding: window.innerWidth <= 768 ? '20px 15px' : '30px 40px',
                          boxShadow: window.innerWidth <= 768 ? '0 4px 8px rgba(0, 0, 0, 0.2)' : '0 8px 16px rgba(0, 0, 0, 0.3)',
                        }}
                      >
                        <Form formContent={formContent} nomeCatalogo={brandData?.nome_brand} />
                      </div>
                      <div style={{ height: window.innerWidth <= 768 ? '20px' : '40px' }}></div>
                    </>
                  )}
                </>
              ) : (
                <div className={styles["error-message"]}>
                  <div>ERROR 404 PAGE DON'T ACCESSIBLE</div>
                  <div>THIS PAGE IS NOT AVAILABLE BECAUSE THE BRAND IS NOT PUBLIC.</div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Pulsante "Call to Action" in fondo alla pagina se `modalCallToActionPosition` è "bottom" */}
      {contactFormRefExists && formContent && formContent.isFormInModal && formContent.modalCallToActionPosition === "bottom" && (
        <>
          <div className={styles["button-container-bottom"]}>
            <button
              onClick={toggleFormModal}
              className={styles["open-form-button"]}
            >
              {formContent.modalCallToAction || ""}
            </button>
          </div>
          <div className={styles["spacer"]}></div> {/* Spazio aggiuntivo sotto il pulsante */}
        </>
      )}

      {contactFormRefExists && formContent && formContent.isFormInModal && formContent.modalCallToActionPosition === 'footer' && (
        <Footer
          onButtonClick={toggleFormModal}
          buttonText={formContent.modalCallToAction || ""}
        />
      )}
    </>
  );
}

export default CatalogueVto;