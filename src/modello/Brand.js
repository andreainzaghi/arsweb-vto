class Brand {
    constructor(doc) {
        this.data_consumption = doc.data_consumption;
        this.descrizione = doc.descrizione;
        this.descrizione_en = doc.descrizione_en;
        this.listaRefsLinea = doc.listaRefsLinea;
        this.contactFormRef = doc.contactFormRef;
        this.nome_brand = doc.nome_brand;
        this.url_logo = doc.url_logo;
        this.web_url = doc.web_url;
        this.hdr_environment = doc.hdr_environment;
        this.take_pic_template = doc.take_pic_template;
        this.isPublic = doc.isPublic;
        this.no_background_logo = doc?.no_background_logo || "";
        this.catalogsPageStyle = doc?.catalogsPageStyle || null;
    }
    toString() {
        return `nome Brand ${this.nome_brand}`;
    }
}

export const brandConverter = {
    toFirestore: (brand) => {
        return {

        }
    },
    fromFirestore: (snapshot, options) => {
        const data = snapshot.data(options);
        return new Brand(data);
    }
};