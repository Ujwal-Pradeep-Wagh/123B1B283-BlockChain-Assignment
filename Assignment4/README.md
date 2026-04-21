# Assignment 4: IPFS Integration

## 📌 Objective
To upload and retrieve files using IPFS (InterPlanetary File System).

---

## ⚙️ IPFS Service Used
Pinata IPFS pinning service was used to upload and manage files on IPFS.

---

## 📚 Libraries Used
- axios
- form-data
- fs (Node.js file system)

---

## 📂 Files Included
- upload.js → Upload file to IPFS
- retrieve.js → Retrieve file using CID
- sample.txt → File to upload
- Screenshots → Proof of execution

---

## 🚀 How Files Are Stored

1. File is read using Node.js `fs` module
2. File is sent to Pinata using `axios`
3. Pinata uploads file to IPFS network
4. A unique CID (Content Identifier) is generated

---

## 🔍 How Files Are Retrieved

1. Use the generated CID
2. Access file via IPFS gateway:
   https://gateway.pinata.cloud/ipfs/<CID>
3. File content is retrieved from IPFS network

---

## 📌 IPFS Hash Example
