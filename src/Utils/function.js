
import {
    doc,
    getDoc,
    collection,
    query,
    where,
    getDocs,
    updateDoc,
    limit,
    addDoc,
  } from "@firebase/firestore";
  import { db } from "../data/base";
  import { getStorage, ref, getMetadata, uploadString } from "firebase/storage";
  import { templateConverter } from "../modello/TakeFotoTemplate";
  import { tagliaConverter } from "../modello/Taglia";
  import { modelloConverter } from "../modello/Modello";
  import { brandConverter } from "../modello/Brand";
  import { lineaConverter } from "../modello/Linea";

export  function readReferenceToFirebase(line, glasses, model, size) {
  // console.log("data input", size[0])

  let refGlasses = doc(db, "Occhiale", glasses);
  let modelsRefsDoc = doc(db, "Modello", model);
  let glassesSize = doc(db, "Taglia", size[0]);
  let lineRefsDoc = doc(db, "Linea", line);
  return [refGlasses, modelsRefsDoc, glassesSize, lineRefsDoc];
}

export async function getDocConsuption(modelList, consuptionDoc) {
  var totSize = 0;
  const storage = getStorage();

  let consuption = await getDoc(consuptionDoc);

  for (const model of modelList) {
    // console.log("Glasses", model);
    const imgRef = ref(storage, model.poster);
    try {
      const metadata = await getMetadata(imgRef);
      totSize = totSize + metadata.size / (1024 * 1024);
      // console.log(totSize, "TOT SIZE MODEL");
    } catch (error) {

    }
  }

  // console.log("DOC", consuption);
  const data = new Date();
  const bandWidth = consuption.data();
  bandWidth.bandwidth_webVto.map((consuptionItem) => {
    if (consuptionItem.month === data.getMonth() + 1) {
      // console.log("ADD TOTSIZE MODEL ", totSize);
      consuptionItem.bandwidth_month += totSize;
      // console.log(
      //   "BANDWITH after add MODELS_SIZE " + consuptionItem.bandwidth_month
      // );
    }
  });

    await updateDoc(consuptionDoc, bandWidth);
  }


export const fetchDataForSingleVto = async ({
    m,
    c,
    single,
    setSingleView,
    setModelRefsDoc,
    setVtoDataGlasses,
    setGlassesRefsDoc,
    setVtoDataBrand,
    setTakePicTemplate,
    setConsumption,
    setBrandRef,
    setVtoDataSize,
    setSizeRefsDoc,
    setVtoDataLinea,
    setVtoDataModel,
    setSelectedVariant,
    setSelectedModelData,
    setSelectedSizeCode,
    setListLenght,
    setSelectedCode,
    glassRefForSave,
    isMobile,
    setLineRefDoc
  }) => {

    try {
      // console.log("IS SINGLE", single);
      if (typeof single !== "undefined" && single !== null) {
        setSingleView(true);
      }
      const docInitVariant = doc(db, "Modello", m).withConverter(
        modelloConverter
      );

      const initDocData = await getDoc(docInitVariant);
      setModelRefsDoc(m);
      const initVariantDoc = initDocData.data();
      // console.log(initVariantDoc);

      const occhialiRef = collection(db, "Occhiale");

      if (initVariantDoc.loadingId.length > 12) {
        var x = initVariantDoc.loadingId.substr(0, 5);
      } else {
        var x = initVariantDoc.loadingId.substr(0, 4);
      }

      // console.log("substring", x);
      const querySnapshot = query(
        occhialiRef,
        where("codiceOcchiale", "==", x),
        limit(1)
      );

      const glassesDocData = await getDocs(querySnapshot);
      // console.log("Glasses", glassesDocData.docs[0].data());

      if (!glassesDocData.empty) {
        const occhiale = glassesDocData.docs[0].data();
        setVtoDataGlasses(occhiale);
        setGlassesRefsDoc(glassesDocData.docs[0].id);
        // console.log(glassesDocData.docs[0]);
        let listaRefsDoc = [];
        const listaSize = await Promise.all(
          occhiale.lista_taglie.map(async (taglia) => {
            const sizeDocData = await getDoc(
              taglia.withConverter(tagliaConverter)
            );
            if (sizeDocData.exists()) {
              listaRefsDoc.push(taglia.id);
              return sizeDocData.data();
            }
          })
        );

        const brandRefd = doc(db, "Brand", c).withConverter(brandConverter);
        const docBrand = await getDoc(brandRefd);

        const consumptionDocRef = doc(
          db,
          "Contatori_Brand",
          docBrand.data().data_consumption
        );

        const docTemplate = doc(
          db,
          "TakeFotoTemplate",
          docBrand.data()?.take_pic_template.id
        ).withConverter(templateConverter);
        const docBrandTempalte = await getDoc(docTemplate);


        // console.log("TakeFotoTemplate",docBrandTempalte.data() );
        setTakePicTemplate(docBrandTempalte.data());
        setConsumption(consumptionDocRef);
        setBrandRef(brandRefd);

        // console.log("brand data",brandDocData.data().hdr_environment);
        setVtoDataBrand(docBrand.data());

        setVtoDataSize(listaSize);
        setSizeRefsDoc(listaRefsDoc);
        // console.log(listaRefsDoc)
        // const listaCategorie = await Promise.all(
        //   occhiale.lista_categorie.map(async (categoria) => {
        //     const tagDocData = await getDoc(
        //       categoria.withConverter(tagConverter)
        //     );
        //     if (tagDocData.exists()) {
        //       return tagDocData.data();
        //     }
        //   })
        // );
        // setTagData(listaCategorie);

        const lineaDocData = await getDoc(
          glassesDocData.docs[0].data().lineaRef.withConverter(lineaConverter)
        );

        setLineRefDoc(lineaDocData.data().id);
        // console.log(lineaDocData.data().id)
        setVtoDataLinea(lineaDocData.data());

        // const consumptionRef = doc(db, "Contatori_Brand", docBrand.data().data_consumption);
        // const consumption = await getDoc(consumptionRef);
        // const sessionConsumption = new SessioneConsumption(consumption.data());

        const listaSizeModel = await Promise.all(
          listaSize.map(async (taglia) => {
            const listaRefModels = taglia.listaRefModels;
            const listaModelli = [];

            for (const modello of listaRefModels) {
              const modelDocData = await getDoc(
                modello.withConverter(modelloConverter)
              );
              if (modelDocData.exists() && modelDocData.data().urlGlb != "") {
                listaModelli.push(modelDocData.data());
              } else {
                // console.log("IL modello non esiste o ha url_glb vuoto, ", modelDocData.data())
              }
            }
            return { ...taglia, listaRefModels, listaModelli };
          })
        );

        setVtoDataSize(listaSizeModel);
        // console.log(listaSizeModel);
        let listaModel = null;
        if (listaSizeModel.length == 1) {
          setSelectedSizeCode(listaSizeModel[0].codiceTaglia);
          listaModel = listaSizeModel[0].listaModelli;
        } else {
          listaSizeModel.map((size, i) => {
            const listModelSize = size.listaModelli;
            listModelSize.map((model) => {
              if (model.id === m) {
                setSelectedSizeCode(listaSizeModel[i].codiceTaglia);
                listaModel = size.listaModelli;
              }
            });
          });
        }

        setListLenght(listaModel.length);

        if (isMobile && listaModel.length > 2) {
          const newList = listaModel.concat(
            listaModel,
            listaModel,
            listaModel,
            listaModel,
            listaModel,
            listaModel,
            listaModel
          );
          listaModel.map((model, i) => {
            if (model.id === m) {
              const indexModelInList = listaModel.length * 3 + i;
              setVtoDataModel(newList);
              setSelectedVariant(newList[indexModelInList].urlGlb);
              setSelectedModelData(newList[indexModelInList]);
              // console.log("variant",newList[indexModelInList]);
              glassRefForSave.current = newList[indexModelInList];
              setSelectedCode(indexModelInList);
            }
          });
        } else {
          setVtoDataModel(listaModel);
          if (listaModel.length == 1) {
            setSelectedModelData(listaModel[0]);
            glassRefForSave.current = listaModel[0];
            setSelectedVariant(listaModel[0].urlGlb);
            // console.log(model.urlProductPage)
            // console.log(i)
            setSelectedCode(0);
          } else {
            listaModel.map((model, i) => {
              // console.log(model,m)

              if (model.id === m) {
                setSelectedModelData(model);
                glassRefForSave.current = model;
                setSelectedVariant(model.urlGlb);
                // console.log(model.urlProductPage)
                // console.log(i)
                setSelectedCode(i);
              }
            });
          }
        }
      }
    } catch (error) {
      console.error(error);
    }
 };


export const checkDeviceAndBrowser = (setIsAndroid,setIsSafari,setIsIOS) => {
  const userAgent = window.navigator.userAgent;

  if (/Android/i.test(userAgent)) {
    setIsAndroid(true);
  }

  let check = /^((?!chrome|android).)*safari/i.test(userAgent);
  // Verifica se il browser è Safari
  if (check) {
    setIsSafari(true);
  }

  if (/iPad|iPhone|iPod/.test(userAgent) && !window.MSStream) {
    setIsIOS(true);
  }
};

