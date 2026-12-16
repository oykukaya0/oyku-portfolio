const districts = {"Adalar":[251,12700000],"Arnavutköy":[415,5250000],"Ataşehir":[458,8499500],"Avcılar":[798,5125000],"Bahçelievler":[1191,6690000],"Bakırköy":[673,24000000],"Bayrampaşa":[188,5774500],"Bağcılar":[451,5500000],"Başakşehir":[819,6690000],"Beykoz":[100,14900000],"Beylikdüzü":[1169,5349000],"Beyoğlu":[186,8875000],"Beşiktaş":[907,21850000],"Büyükçekmece":[476,6500000],"Esenler":[516,3750000],"Esenyurt":[1157,2950000],"Eyüpsultan":[643,7250000],"Fatih":[746,4000000],"Gaziosmanpaşa":[560,5675000],"Güngören":[194,6100000],"Kadıköy":[1137,19750000],"Kartal":[618,7750000],"Kağıthane":[1055,5890000],"Küçükçekmece":[1165,5500000],"Maltepe":[1155,8650000],"Pendik":[764,6875000],"Sancaktepe":[758,5900000],"Sarıyer":[606,19700000],"Silivri":[211,4200000],"Sultanbeyli":[627,5650000],"Sultangazi":[369,4640000],"Tuzla":[389,7250000],"Zeytinburnu":[353,7990000],"Çatalca":[7,5750000],"Çekmeköy":[622,6750000],"Ümraniye":[753,6950000],"Üsküdar":[1146,11000000],"Şişli":[1120,7625000]};
const byId=id=>document.getElementById(id);
function updateDistrict(){
 const [n,price]=districts[byId("district").value];
 byId("count").textContent=n.toLocaleString("tr-TR")+" ilan · Medyan fiyat";
 byId("price").textContent=price.toLocaleString("tr-TR")+" ₺";
 byId("level").style.width=(100*price/Math.max(...Object.values(districts).map(d=>d[1])))+"%";
}
byId("district").onchange=updateDistrict;
updateDistrict();
function permissions(){
 document.querySelectorAll(".permissions b").forEach((cell,i)=>{
 const allowed=i===byId("role").selectedIndex;
 cell.dataset.allowed=allowed;
 cell.textContent=allowed?"✓ Yetkili":"—";
 });
}
byId("role").onchange=permissions;
permissions();
document.querySelectorAll("[data-screen]").forEach(button=>button.onclick=()=>{
 const image=byId("hotelview");
 image.src="images/hotel/"+button.dataset.screen+".png";
 image.alt="Otel uygulaması · "+button.textContent;
 document.querySelectorAll("[data-screen]").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
});
document.querySelector(".play").onclick=function(){
 const video=document.querySelector("#vision video");
 this.hidden=true;
 video.tabIndex=0;
 video.focus();
 video.play().catch(()=>{this.hidden=false});
};
