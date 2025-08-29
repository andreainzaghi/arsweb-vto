class ARShadesForm {
    constructor(doc) {
        this.emails_sent_number = doc.emails_sent_number || "";
        this.fieldsList = doc.fieldsList || [];
        this.formCallToAction = doc.formCallToAction || "";
        this.formDescription = doc.formDescription || "";
        this.isFormInModal = doc.isFormInModal || false;
        this.modalCallToAction = doc.modalCallToAction || "";
        this.sendTo = doc.sendTo || "";
        this.sendTo_cc_List = doc.sendTo_cc_List || [];
    }

    toString() {
        return `ARShadesForm {
            emails_sent_number: ${this.emails_sent_number},
            fieldsList: ${JSON.stringify(this.fieldsList)},
            formCallToAction: ${this.formCallToAction},
            formDescription: ${this.formDescription},
            isFormInModal: ${this.isFormInModal},
            modalCallToAction: ${this.modalCallToAction},
            sendTo: ${this.sendTo},
            sendTo_cc_List: ${JSON.stringify(this.sendTo_cc_List)}
        }`;
    }
}

export const brandConverter = {
    toFirestore: (arshadesform) => {
        return {
            emails_sent_number: arshadesform.emails_sent_number,
            fieldsList: arshadesform.fieldsList,
            formCallToAction: arshadesform.formCallToAction,
            formDescription: arshadesform.formDescription,
            isFormInModal: arshadesform.isFormInModal,
            modalCallToAction: arshadesform.modalCallToAction,
            sendTo: arshadesform.sendTo,
            sendTo_cc_List: arshadesform.sendTo_cc_List,
        };
    },
    fromFirestore: (snapshot, options) => {
        const data = snapshot.data(options);
        return new ARShadesForm(data);
    }
};