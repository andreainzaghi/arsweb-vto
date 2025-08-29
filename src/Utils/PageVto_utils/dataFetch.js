// datafetch.js

import { doc, getDoc, collection, query, where, getDocs, limit } from "@firebase/firestore";
import { modelloConverter } from "../../modello/Modello";
import { tagliaConverter } from "../../modello/Taglia";
import { brandConverter } from "../../modello/Brand";
import { lineaConverter } from "../../modello/Linea";
import { templateConverter } from "../../modello/TakeFotoTemplate";
import { db } from "../../data/base";
import { isMobile } from "react-device-detect";

// Importa altre utilità se necessario

export const fetchData = async (c, m, single, accessKeyTrue, accessKey) => {
  let data = {};
  try {
    // Verifica se la modalità singola è attivata
    if (typeof single !== "undefined" && single !== null) {
      data.singleView = true;
    }

    // Recupera i dati del modello iniziale
    const docInitVariant = doc(db, "Modello", m).withConverter(modelloConverter);
    const initDocData = await getDoc(docInitVariant);
    data.modelsRefsDoc = m;
    const initVariantDoc = initDocData.data();

    // Logica per ottenere i dati dell'occhiale
    const occhialiRef = collection(db, "Occhiale");
    const x = initVariantDoc.loadingId.length > 12
      ? initVariantDoc.loadingId.substr(0, 5)
      : initVariantDoc.loadingId.substr(0, 4);

    const querySnapshot = query(occhialiRef, where("codiceOcchiale", "==", x), limit(1));
    const glassesDocData = await getDocs(querySnapshot);

    if (!glassesDocData.empty) {
      const occhiale = glassesDocData.docs[0].data();
      data.vtoDataGlasses = occhiale;
      data.glassesRefsDocList = glassesDocData.docs[0].id;

      let listaRefsDoc = [];
      const listaSizePromises = occhiale.lista_taglie.map(async (taglia) => {
        const sizeDocData = await getDoc(taglia.withConverter(tagliaConverter));
        if (sizeDocData.exists()) {
          listaRefsDoc.push(taglia.id);
          return sizeDocData.data();
        }
      });
      const listaSize = await Promise.all(listaSizePromises);

      const brandRefd = doc(db, "Brand", c).withConverter(brandConverter);
      const docBrand = await getDoc(brandRefd);
      const isBrandPublic = docBrand.data()?.isPublic;

      if (!isBrandPublic && !accessKeyTrue) {
        data.accessError2 = true;
      }

      const consumptionDocRef = doc(db, "Contatori_Brand", docBrand.data().data_consumption);
      // console.log("docBrand.data()?.take_pic_template.id", docBrand.data()?.take_pic_template.id);
      const docTemplate = doc(db, "TakeFotoTemplate", docBrand.data()?.take_pic_template.id).withConverter(templateConverter);
      const docBrandTempalte = await getDoc(docTemplate);
      // console.log("docBrandTempalte", docBrandTempalte.data());
      data.takePicTemplate = docBrandTempalte.data();
      data.consumption = consumptionDocRef;
      data.brandRef = brandRefd;
      data.vtoDataBrand = docBrand.data();

      data.vtoDataSize = listaSize;
      data.sizeRefsDoc = listaRefsDoc;

      const lineaDocData = await getDoc(glassesDocData.docs[0].data().lineaRef.withConverter(lineaConverter));
      data.lineRefDoc = lineaDocData.data().id;
      data.vtoDataLinea = lineaDocData.data();

      const listaSizeModelPromises = listaSize.map(async (taglia) => {
        const listaRefModels = taglia.listaRefModels;
        const listaModelli = [];

        for (const modello of listaRefModels) {
          const modelDocData = await getDoc(modello.withConverter(modelloConverter));
          if (modelDocData.exists() && modelDocData.data().urlGlb !== "") {
            listaModelli.push(modelDocData.data());
          }
        }
        return { ...taglia, listaRefModels, listaModelli };
      });
      const listaSizeModel = await Promise.all(listaSizeModelPromises);

      data.vtoDataSize = listaSizeModel;

      let listaModel = null;
      if (listaSizeModel.length === 1) {
        data.selectedSizeCode = listaSizeModel[0].codiceTaglia;
        listaModel = listaSizeModel[0].listaModelli;
      } else {
        listaSizeModel.forEach((size, i) => {
          size.listaModelli.forEach((model) => {
            if (model.id === m) {
              data.selectedSizeCode = listaSizeModel[i].codiceTaglia;
              listaModel = size.listaModelli;
            }
          });
        });
      }

      data.listLenght = listaModel.length;

      if (docBrand.data().isPublic) {
        data.isEmptyState = true;
      } else {
        if (!accessKey) {
          listaModel = listaModel.filter(modello => modello.stato === 'In Pubblicazione' || modello.stato === 'Pubblicato' || modello.stato === 'Rev. Modellista');
        }

        if (listaModel.length === 0) {
          data.isEmptyState = false;
          data.accessError = true;
        } else {
          data.isEmptyState = true;
        }
      }

      // Ordina la lista in base al coloreFrame A-Z
      listaModel.sort((a, b) => a.coloreFrame.localeCompare(b.coloreFrame));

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
        listaModel.forEach((model, i) => {
          if (model.id === m) {
            const indexModelInList = listaModel.length * 3 + i;
            data.vtoDataModel = newList;

            data.selectedVariant = newList[indexModelInList].urlGlb;
            data.selectedModelData = newList[indexModelInList];
            data.glassRefForSave = newList[indexModelInList];
            data.selectedCode = indexModelInList;
          }
        });
      } else {
        data.vtoDataModel = listaModel;
        if (listaModel.length === 1) {
          data.selectedModelData = listaModel[0];
          data.glassRefForSave = listaModel[0];

          data.selectedVariant = listaModel[0].urlGlb;
          data.selectedCode = 0;
        } else {
          listaModel.forEach((model, i) => {
            if (model.id === m) {
              data.selectedModelData = model;
              data.glassRefForSave = model;

              data.selectedVariant = model.urlGlb;
              data.selectedCode = i;
            }
          });
        }
      }
    }
  } catch (error) {
    console.error(error);
  }

  return data;
};
