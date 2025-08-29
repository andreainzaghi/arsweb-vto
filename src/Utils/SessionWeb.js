import { doc, setDoc, addDoc, collection } from '@firebase/firestore';

import Cookies from 'js-cookie';
import { db } from "../data/base";
import axios from "axios";



class SessioneWeb {
  constructor() {
    this.data_fine_user_session = null
    this.data_inizio_sessione = null
    this.device = null
    this.device_id = null
    this.device_os = null
    this.glassesRefs = []
    this.glassesRefsDoc = []
    this.glassesSize = []
    this.is_first_session = true
    this.modelRefs = []
    this.lineaRefs = []
    this.lista_occhiali_visualizzati = []
    this.total_time = 0
    this.ref_catalogo = null
    this.docRef = null; 
    this.referrer = document.referrer || 'UNKNOWN';
    this.sessionInterval = null;  // Aggiungi una variabile per l'intervallo

  }

  

  async startSession() {
    const padWithZero = (number) => number.toString().padStart(2, '0');

  
    const date = new Date(); // Usa il tuo oggetto date
    const year = date.getFullYear();
    const month = padWithZero(date.getMonth() + 1); // Aggiungi 1 al mese, poiché i mesi sono basati su zero (0-11)
    const day = padWithZero(date.getDate());
    const hours = padWithZero(date.getHours());
    const minutes = padWithZero(date.getMinutes());
    const seconds = padWithZero(date.getSeconds());

    this.data_inizio_sessione = `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
    const isFirstSession = !Cookies.get('visited');
    const expirationDays = 90; // Durata del cookie in giorni
    if (!Cookies.get('visited')) {
      Cookies.set('visited', 'true', { expires: expirationDays, path:'/'});
    }
    this.is_first_session = isFirstSession;
  
    // Identifica le informazioni del dispositivo
    const userAgent = navigator.userAgent;
    let browserName;
    if (userAgent.indexOf('Firefox') > -1) {
      browserName = 'Mozilla Firefox';
    } else if (userAgent.indexOf('Chrome') > -1) {
      browserName = 'Google Chrome';
    } else if (userAgent.indexOf('Safari') > -1) {
      browserName = 'Apple Safari';
    } else if (userAgent.indexOf('Opera') > -1 || userAgent.indexOf('OPR') > -1) {
      browserName = 'Opera';
    } else if (userAgent.indexOf('Trident') > -1) {
      browserName = 'Microsoft Internet Explorer';
    } else if (userAgent.indexOf('Edge') > -1) {
      browserName = 'Microsoft Edge';
    } else {
      browserName = 'Unknown';
    }
    const deviceOS = navigator.userAgent;
    let deviceID= "";
    try {
      const res = await axios.get("https://api.ipify.org/?format=json");
      deviceID = res.data.ip;
    } catch (error) {
      deviceID = "blocked";
    }

    this.device = browserName;
    this.device_id = deviceID;
    this.device_os = deviceOS;
  

    //COMMENT FOR CATALOUGE VTO
    const docRef = await addDoc(collection(db, "Sessione_WebVto"), {
      data_fine_user_session:  `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`,
      data_inizio_sessione: this?.data_inizio_sessione,
      device: this?.device_os,
      device_id: this?.device_id,
      device_os: this?.device,
      glassesRefs: this?.glassesRefs,
      // glassesRefsDoc: this?.glassesRefsDoc,
      glassesSize: this?.glassesSize,
      is_first_session: this?.is_first_session,
      modelRefs: this?.modelRefs,
      lineaRefs: this?.lineaRefs,
      ref_catalogo: this.ref_catalogo,
      lista_occhiali_visualizzati: this?.lista_occhiali_visualizzati,
      referral: this.referrer,
    });
    this.docRef = docRef;
  }

   updateSessionDoc() {

    const padWithZero = (number) => number.toString().padStart(2, '0');
    const date = new Date(); // Usa il tuo oggetto date
    const year = date.getFullYear();
    const month = padWithZero(date.getMonth() + 1); // Aggiungi 1 al mese, poiché i mesi sono basati su zero (0-11)
    const day = padWithZero(date.getDate());
    const hours = padWithZero(date.getHours());
    const minutes = padWithZero(date.getMinutes());
    const seconds = padWithZero(date.getSeconds());
    this.data_fine_user_session=`${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;

    this.updateModelloFinalTime();  // Aggiorna il tempo per l'ultimo modello visualizzato


    if(this.docRef !== null){
   
   
      const sessionRef = doc(db, 'Sessione_WebVto', this.docRef?.id);

    //COMMENT FOR CATALOUGE VTO
     setDoc(sessionRef, {
      data_fine_user_session: this?.data_fine_user_session,
      data_inizio_sessione: this?.data_inizio_sessione,
      device: this?.device_os,
      device_id: this?.device_id,
      device_os: this?.device,
      glassesRefs: this?.glassesRefs,
      glassesSize: this?.glassesSize,
      is_first_session: this?.is_first_session,
      modelRefs: this?.modelRefs,
      lineaRefs: this?.lineaRefs,
      lista_occhiali_visualizzati: this?.lista_occhiali_visualizzati,
      total_time: this?.total_time,
      ref_catalogo: this.ref_catalogo,
      referral: this.referrer,
    });


  }
  
  }

  addBrandRef(brandRef){
    this.ref_catalogo = brandRef
  }

  startSessionUpdate(intervalSeconds) {
    if (this.sessionInterval) {
      clearInterval(this.sessionInterval);  // Pulisci eventuali intervalli esistenti
    }
  
    // Esegui l'aggiornamento ogni intervalSeconds
    this.sessionInterval = setInterval(() => {
      this.updateModelloFinalTime();  // Aggiorna i tempi di visualizzazione degli occhiali
      this.updateSessionDoc();  // Aggiorna i dati su Firebase
      
      // Controllo per fermare l'aggiornamento dopo 4 minuti (240 secondi)
      if (this.total_time >= 240) {
        // console.log('Interrompo l\'aggiornamento della sessione: raggiunto il limite di 4 minuti.');
        this.stopSessionUpdate();  // Ferma l'aggiornamento periodico
      }
    }, intervalSeconds * 1000);
  }
  

  stopSessionUpdate() {
    if (this.sessionInterval) {
      clearInterval(this.sessionInterval);
      this.sessionInterval = null;
      // console.log('Sessione fermata.');
    }
  }

  addGlassesRefsDoc(glassesRef) {
    this.glassesRefs.push(glassesRef)
    this.updateSessionDoc()

  }

  addReferral(referral){
    this.referral = referral;
  }

  addGlassesSize(sizeRef) {
    this.glassesSize = sizeRef;
    this.updateSessionDoc()

  }

  addModelRef(modelRef) {
    const existingRefModel = this.modelRefs.find(model => model === modelRef);
    if(!existingRefModel){
      this.modelRefs.push(modelRef)
    }
    this.updateSessionDoc()

  }

  addLineaRef(lineaRef) {
    this.lineaRefs.push(lineaRef)
    this.updateSessionDoc()

  }

  addVisualizedGlasses(glassesRef, lineaRef, nome_occhiale, totalSeconds) {
    const visualizedGlasses = {
      date: new Date(),
      glassesRefs: glassesRef,
      lineaRefs: lineaRef,
      nome_occhiale: nome_occhiale,
      totalSeconds: totalSeconds,
      listaModelliProvati: []
    }
    this.lista_occhiali_visualizzati.push(visualizedGlasses)
    this.updateSessionDoc()

  }

  updateTotalTimeGlasses(){
      let totalSession = 0;
      this.lista_occhiali_visualizzati.map((glasses) => {
        let totalGlasses = 0;
        glasses.listaModelliProvati.map((model)=> {
            totalGlasses += model.totalSeconds;
        })
        glasses.totalSeconds = totalGlasses;
        totalSession +=totalGlasses
       }
  )
  this.total_time = totalSession;
 
  } 


  addModelloProvato(modelRef, tagliaRef, totalSeconds) {
    const lastVisualizedGlasses = this.lista_occhiali_visualizzati[this.lista_occhiali_visualizzati.length - 1];
    const existingModelloProvato = lastVisualizedGlasses.listaModelliProvati.find(modelloProvato => modelloProvato.modelRef.id === modelRef.id);
    if (existingModelloProvato) {

      existingModelloProvato.timestart = new Date();
      existingModelloProvato.lastUpdate = existingModelloProvato.timestart;
    } else {
      const newModelloProvato = {
        modelRef: modelRef,
        tagliaRef: tagliaRef,
        timestart: new Date(),
        totalSeconds: totalSeconds,
        lastUpdate: new Date()
      }
      lastVisualizedGlasses.listaModelliProvati.push(newModelloProvato);
    }
    this.updateSessionDoc()

  }

  updateModelloFinalTime() {
    if (this.lista_occhiali_visualizzati.length === 0) {
      return;
    }
  
    const lastVisualizedGlasses = this.lista_occhiali_visualizzati[this.lista_occhiali_visualizzati.length - 1];
  
    if (!lastVisualizedGlasses || lastVisualizedGlasses.listaModelliProvati.length === 0) {
      return;
    }
  
    let modelloProvato = lastVisualizedGlasses.listaModelliProvati[lastVisualizedGlasses.listaModelliProvati.length - 1];
  
    const now = new Date();
    const diff = Math.floor((now - modelloProvato.lastUpdate) / 1000);
    modelloProvato.totalSeconds += diff;
    modelloProvato.lastUpdate = now;
  
    this.updateTotalTimeGlasses();
  }
  
  

  updateModelloTime(modelRef) {
    const lastVisualizedGlasses = this.lista_occhiali_visualizzati[this.lista_occhiali_visualizzati.length - 1];
    lastVisualizedGlasses.listaModelliProvati.forEach(modelloProvato => {
    if (modelloProvato.modelRef.id === modelRef) {
      const now = new Date();
      const diff = Math.floor((now - modelloProvato.lastUpdate) / 1000);
      modelloProvato.totalSeconds += diff;
      modelloProvato.lastUpdate = now;
    }
  })
  this.updateTotalTimeGlasses();
}
  
}

export default SessioneWeb;


