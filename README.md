# LSAC-WEBAPP-VlogIT
O aplicație web pentru postat vloguri, (un YouTube în miniatură).
## Detalii
VlogIT este pornit ca un proiect propus de departamentul de IT al ligii studenților a facultății de automatică și calculatoare. Cum am scris și în titlu, acest mic web app implementează o mică parte din funcționalitățile YouTube precum Încărcarea de videoclipuri (vloguri), comentarea, aprecierea lor etc.
## Implementare
Nu am să enumăr aici fiecare bibliotecă / pachet pe care l-am folosit, ci doar câteva care chiar mi-au atras atenția și pe care le-am considerat utile și / sau interesante.
- [Material UI](https://mui.com/material-ui/): Componentă react pentru partea de frontend. Gata cu .css files:))). Plus că au fost mult mai ușor de scris din punctul de vedere al accesibilității. Există prin .jsx-uri câteva lucruri pentru design, dar mult mai simplu.
- [libphonenumber-js](https://www.npmjs.com/package/libphonenumber-js): Pachet pentru parsarea numerelor de telefon. M-am gândit că, dacă tot pot introduce și numărul de telefon la crearea contului de utilizator, de ce să nu îl și parsez și să pot alege și prefixul de țară?
- [Multer](https://www.npmjs.com/package/multer): pachet pe care eu l-am utilizat pentru încărcarea fișierelor (a videourilor pe server).
## Cum se rulează
Nodejs și git instalat pe PC:
```sh
git clone https://github.com/GruiaChiscop/LSAC-WEBAPP-VlogIT
```
Apoi node (versiunea 22 LTS sau mai nouă; Vite 8 cere minim Node 20.19):
```sh
brew install node
```
Sau, după caz (pe unele versiuni de Ubuntu, `apt` instalează un Node prea vechi; în cazul ăsta folosește [nodejs.org](https://nodejs.org) sau NodeSource):
```bash
sudo apt install nodejs
```
Sau Windows prin winget:
```sh
winget install OpenJS.NodeJS.LTS
```
### Baza de date
Serverul folosește MongoDB. Poți rula MongoDB local sau poți folosi un cluster [MongoDB Atlas](https://www.mongodb.com/atlas). Local, pe macOS:
```sh
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```
Pentru alte sisteme, consultă [ghidul de instalare MongoDB](https://www.mongodb.com/docs/manual/installation/).
### Setup server
```sh
cd LSAC-WEBAPP-VlogIT/backend
cp .env.example .env
npm i
npm run dev
```
În `.env` poți schimba `MONGO_URI` (dacă folosești Atlas) și ar trebui să schimbi `JWT_SECRET`. Fără fișierul `.env`, serverul nu pornește.
### Setup client (aplicația web)
Într-un al doilea terminal, din folderul în care ai clonat proiectul (serverul trebuie să ruleze în continuare):
```sh
cd LSAC-WEBAPP-VlogIT/ProbaIT2026
npm i
npm run dev
```
Apoi accesează [http://localhost:5173](http://localhost:5173) dintr-un browser.
Et voilà, c'est tout! Bine ai venit pe YouTube LSAC! Păcat că nu i-au zis așa la proiect.
## Lucruri importante pe care le-am descoperit în dezvoltarea VlogIT
Deși este primul meu proiect de genul, și la început React și tot acest nou ecosistem mi s-a părut destul de intimidant, pe măsură ce am citit documentație și am scris cod, am început să fac paralele cu alte limbaje și sisteme pe care le-am utilizat în trecut. SwiftUI, fiind unul dintre frameworkurile cu care sunt foarte familiar, am încercat ca, pe măsură ce învățam MUI și componentele sale, să fac asocieri cu ceea ce foloseam acolo. `@State private var x=0`, deși nu identic, se aseamănă întrucâtva cu `const [x, setX]=useState(0);`.
Cât despre Backend, ei bine, pot să spun că aici a fost vorba doar de sintaxa javascript cu care încă încerc să mă obișnuiesc, și despre învățarea API-urilor.
### Ce mi-ar fi plăcut poate să fac diferit?
În dezvoltarea acestui web app, am avut și mentori pe care îi puteam consulta. Mi-aș fi dorit ca, în loc să caut să-mi rezolv singur toate problemele, să fi cerut ajutor mentorului meu în legătură cu, de exemplu, implementarea searchului pe pagina de vloguri sau cu găsirea unui pachet precum MUI pentru frontend.
