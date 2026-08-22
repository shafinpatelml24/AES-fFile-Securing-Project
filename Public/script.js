// ================= FILE SELECTION =================

const encryptFile = document.getElementById("encryptFile");
const decryptFile = document.getElementById("decryptFile");

const encryptFileName = document.getElementById("encryptFileName");
const decryptFileName = document.getElementById("decryptFileName");


encryptFile.addEventListener("change", function () {

    if (this.files.length > 0) {

        encryptFileName.textContent =
            "Selected: " + this.files[0].name;

    } else {

        encryptFileName.textContent =
            "No file selected";
    }

});


decryptFile.addEventListener("change", function () {

    if (this.files.length > 0) {

        decryptFileName.textContent =
            "Selected: " + this.files[0].name;

    } else {

        decryptFileName.textContent =
            "No encrypted file selected";
    }

});


// ================= PASSWORD SHOW / HIDE =================

function togglePassword(passwordId) {

    const password =
        document.getElementById(passwordId);

    if (password.type === "password") {

        password.type = "text";

    } else {

        password.type = "password";
    }

}


document
    .getElementById("encryptEye")
    .addEventListener("click", function () {

        togglePassword("encryptPassword");

    });


document
    .getElementById("decryptEye")
    .addEventListener("click", function () {

        togglePassword("decryptPassword");

    });


// ================= ENCRYPT FILE =================

let encryptedFileData = null;
let encryptedFileName = "encrypted-file.aes";


document
    .getElementById("encryptButton")
    .addEventListener("click", async function () {

        const file =
            encryptFile.files[0];

        const password =
            document.getElementById("encryptPassword").value;


        if (!file) {

            alert("Please select a file.");

            return;
        }


        if (!password) {

            alert("Please enter an encryption password.");

            return;
        }


        const formData = new FormData();

        formData.append("file", file);

        formData.append("password", password);


        try {

            const button = this;

            button.disabled = true;

            button.textContent =
                "🔄 Encrypting...";


            const response =
                await fetch("/encrypt", {

                    method: "POST",

                    body: formData

                });


            const data =
                await response.json();


            if (!data.success) {

                throw new Error(
                    data.error || "Encryption failed."
                );

            }


            document
                .getElementById("encryptResult")
                .value = data.result;


            encryptedFileData =
                data.file;


            encryptedFileName =
                data.fileName + ".aes";


            alert("File encrypted successfully!");

        } catch (error) {

            console.error(error);

            alert(
                error.message ||
                "Encryption failed."
            );

        } finally {

            this.disabled = false;

            this.textContent =
                "🔒 Encrypt File";
        }

    });


// ================= COPY CIPHERTEXT =================

document
    .getElementById("copyButton")
    .addEventListener("click", async function () {

        const result =
            document.getElementById("encryptResult").value;


        if (!result) {

            alert(
                "No ciphertext available."
            );

            return;
        }


        try {

            await navigator.clipboard.writeText(
                result
            );

            alert(
                "Ciphertext copied successfully!"
            );

        } catch (error) {

            alert(
                "Unable to copy ciphertext."
            );

        }

    });


// ================= DOWNLOAD ENCRYPTED FILE =================

document
    .getElementById("downloadButton")
    .addEventListener("click", function () {

        if (!encryptedFileData) {

            alert(
                "Please encrypt a file first."
            );

            return;
        }


        const binaryData =
            atob(encryptedFileData);


        const bytes =
            new Uint8Array(binaryData.length);


        for (
            let i = 0;
            i < binaryData.length;
            i++
        ) {

            bytes[i] =
                binaryData.charCodeAt(i);

        }


        const blob =
            new Blob(
                [bytes],
                {
                    type:
                        "application/octet-stream"
                }
            );


        const url =
            URL.createObjectURL(blob);


        const link =
            document.createElement("a");


        link.href = url;

        link.download =
            encryptedFileName;


        document.body.appendChild(link);

        link.click();

        document.body.removeChild(link);


        URL.revokeObjectURL(url);

    });


// ================= DECRYPT FILE =================

let decryptedFileData = null;
let decryptedFileName = "decrypted-file";


document
    .getElementById("decryptButton")
    .addEventListener("click", async function () {

        const file =
            decryptFile.files[0];


        const password =
            document
                .getElementById("decryptPassword")
                .value;


        if (!file) {

            alert(
                "Please select an encrypted file."
            );

            return;
        }


        if (!password) {

            alert(
                "Please enter the decryption password."
            );

            return;
        }


        const formData =
            new FormData();


        formData.append(
            "file",
            file
        );


        formData.append(
            "password",
            password
        );


        try {

            const button = this;

            button.disabled = true;

            button.textContent =
                "🔄 Decrypting...";


            const response =
                await fetch("/decrypt", {

                    method: "POST",

                    body: formData

                });


            const data =
                await response.json();


            if (!data.success) {

                throw new Error(
                    data.error ||
                    "Decryption failed."
                );

            }


            decryptedFileData =
                data.file;


            decryptedFileName =
                data.fileName;


            // Show text if possible
            try {

                const binary =
                    atob(data.result);


                const bytes =
                    new Uint8Array(binary.length);


                for (
                    let i = 0;
                    i < binary.length;
                    i++
                ) {

                    bytes[i] =
                        binary.charCodeAt(i);

                }


                const text =
                    new TextDecoder()
                    .decode(bytes);


                document
                    .getElementById("decryptResult")
                    .value = text;

            } catch (error) {

                document
                    .getElementById("decryptResult")
                    .value =
                        "File decrypted successfully. Click Download Decrypted File.";

            }


            alert(
                "File decrypted successfully!"
            );

        } catch (error) {

            console.error(error);

            alert(
                error.message ||
                "Decryption failed."
            );

        } finally {

            this.disabled = false;

            this.textContent =
                "🔓 Decrypt File";
        }

    });


// ================= DOWNLOAD DECRYPTED FILE =================

document
    .getElementById("downloadDecryptedButton")
    .addEventListener("click", function () {

        if (!decryptedFileData) {

            alert(
                "Please decrypt a file first."
            );

            return;
        }


        const binaryData =
            atob(decryptedFileData);


        const bytes =
            new Uint8Array(
                binaryData.length
            );


        for (
            let i = 0;
            i < binaryData.length;
            i++
        ) {

            bytes[i] =
                binaryData.charCodeAt(i);

        }


        const blob =
            new Blob(
                [bytes],
                {
                    type:
                        "application/octet-stream"
                }
            );


        const url =
            URL.createObjectURL(blob);


        const link =
            document.createElement("a");


        link.href = url;

        link.download =
            decryptedFileName;


        document.body.appendChild(link);

        link.click();

        document.body.removeChild(link);


        URL.revokeObjectURL(url);

    });