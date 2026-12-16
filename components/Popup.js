import React, { useState, useEffect } from 'react';
import { MdClose } from 'react-icons/md';

// ===== Zoho CRM webform settings =====
// Same Zoho CRM webform as the Enquire page (components/ContactForm.js),
// so popup enquiries become Leads in Zoho CRM instead of going to the old AWS email program.
const ZOHO = {
    action: "https://crm.zoho.in/crm/WebToLeadForm",
    xnQsjsdp: "fb0387e857508fa2926575d708213e436eddbd9c182b131fb15ea1ff1d1bdb08",
	xmIwtLD:  "4ec2402f78c2ac0eb6fb401aa336a7600f5a5a22485776463d29cd272a916e27461beebc47efd8707f30c6b0e0475593",
    actionType: "TGVhZHM=", // "Leads"
    returnURL: "https://www.rainyfilters.com/contact-us/enquire?submitted=true",
};

// Sends one enquiry to Zoho CRM in the background (the visitor stays on the page).
const sendToZoho = async ({ name, phone, email, message }) => {
    // Zoho needs a Last Name. "Rahul Bajaj" -> First: Rahul, Last: Bajaj | "Rahul" -> Last: Rahul
    const parts = name.trim().split(/\s+/).filter(Boolean);
    const firstName = parts.length > 1 ? parts[0].slice(0, 40) : "";
    const lastName = (parts.length > 1 ? parts.slice(1).join(" ") : (parts[0] || "")).slice(0, 80);

    const body = new URLSearchParams();
    body.append("xnQsjsdp", ZOHO.xnQsjsdp);
    body.append("zc_gad", "");
    body.append("xmIwtLD", ZOHO.xmIwtLD);
    body.append("actionType", ZOHO.actionType);
    body.append("returnURL", ZOHO.returnURL);
    body.append("aG9uZXlwb3Q", ""); // Zoho spam trap - must stay empty
    body.append("First Name", firstName);
    body.append("Last Name", lastName);
    body.append("Mobile", phone.trim());
    body.append("Lead Source", "Website");
    body.append("Email", email.trim());
    body.append("Description", "[Website popup - RWH Consultancy] " + message.trim());

    // "no-cors": Zoho saves the lead but the browser can't read Zoho's reply.
    // An error here means the request could not be sent at all (e.g. no internet).
    await fetch(ZOHO.action, { method: "POST", mode: "no-cors", body });
};
// import { toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

const overlayStyles = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000111
};

const popupStyles = {
    backgroundColor: '#fff',
    borderRadius: '50px',
    boxShadow: '0 0 10px rgba(0, 0, 0, 0.3)',
    position: 'relative',
    zIndex: 100111
};

const closeButtonStyles = {
    width: 'fixed',
    height: 'auto',
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    fontSize: '30px',
    padding: '10px',
    display: 'flex',
    justifyContent: 'end'
};

const Popup = ({ setisOpenPop, setErrorPopup }) => {
    const [showPopup, setShowPopup] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [errStatus, setErrStatus] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        email: "",
        message: "",
    });
    const { name, phone, email, message } = formData;
    let AlertResponse = null;

    const closePopup = () => {
        setShowPopup(false);
    };

    useEffect(() => {
        const lastPopupShownDate = localStorage.getItem('lastPopupShownDate');
        const currentDate = new Date().toISOString().slice(0, 10); // Get current date in YYYY-MM-DD format

        if (lastPopupShownDate !== currentDate) {
            setTimeout(() => {
                setShowPopup(true);
            }, 5000);
            localStorage.setItem('lastPopupShownDate', currentDate);
            // localStorage.setItem('lastPopupShownDate', '2024-04-06');
        }
    }, []);



    const onChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        if (submitting) return;

        if (name.trim() !== "" && phone.trim() !== "" && email.trim() !== "" && message.trim() !== "") {
            setSubmitting(true);
            setErrStatus(false);
            try {
                await sendToZoho({ name, phone, email, message });
                setFormData({ name: "", phone: "", email: "", message: "" });
                setisOpenPop(true);   // shows the existing thank-you popup on the home page
                setShowPopup(false);
            } catch (err) {
                setErrStatus(true);
                if (setErrorPopup) setErrorPopup(true);
            } finally {
                setSubmitting(false);
            }
        }
    };

    if (errStatus) {
        AlertResponse = (
            <div
                class="alert alert-danger"
                role="alert"
                onClose={() => setErrStatus(false)}
                dismissible
            >
                <p>
                    Oh snap! Something went wrong. Please drop an email at
                    sales@rainyfilters.com
                </p>
            </div>
        );
    }

    if (showSuccess) {
        AlertResponse = (
            <div
                class="alert alert-primary"
                role="alert"
                onClose={() => setShowSuccess(false)}
                dismissible
            >
                <p>
                    <p>Thanks for writing to us, we will get back to you shortly</p>
                </p>
            </div>
        );
    }

    return showPopup ? (
        <div style={overlayStyles}>
            <div style={popupStyles}>
                <div className='contentStyles'>
                    <div style={{ display: 'flex' }}>
                        <div className='image-section'>
                            <img src="../static/images/contact-form.png" alt="" className='imagheight' />
                        </div>
                        <div className="form-section">
                            <div className='colseBtn'>
                                <div style={closeButtonStyles} onClick={closePopup}>
                                    {/* &times; */}
                                    <MdClose />
                                </div>
                            </div>
                            <div className="gtintchrgt">
                                <p className='form-heading my-heading'>
                                    RWH Consultancy
                                </p>

                                <form onSubmit={onSubmit}>
                                    <div className="fominpt myinput">
                                        <input
                                            value={name}
                                            onChange={onChange}
                                            type="text"
                                            name="name"
                                            placeholder="Name:"
                                            required
                                        />
                                    </div>
                                    <div className="fominpt myinput">
                                        <input
                                            value={phone}
                                            onChange={onChange}
                                            type="text"
                                            name="Mobile"
                                            placeholder="Phone:"
                                            required
                                        />
                                    </div>
                                    <div className="fominpt myinput">
                                        <input
                                            value={email}
                                            onChange={onChange}
                                            type="email"
                                            name="email"
                                            placeholder="Email id:"
                                            required
                                        />
                                    </div>
                                    <div className="fominpt frmmsg myinput1 ">
                                        <input
                                            value={message}
                                            onChange={onChange}
                                            type="textarea"
                                            name="message"
                                            placeholder="Message:"
                                            required
                                        />
                                    </div>
                                    <div className="fominpt frmbtn mybutton">
                                        <div style={{ textAlign: 'center' }}>
                                            <input type="submit" name="submit" value={submitting ? "Sending..." : "Book a Free Session"} disabled={submitting} />
                                        </div>
                                    </div>
                                </form>
                            </div>
                            {AlertResponse}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    ) : null;
};

export default Popup;
