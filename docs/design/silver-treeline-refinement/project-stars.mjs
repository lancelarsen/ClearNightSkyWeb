import { writeFileSync } from 'node:fs';
import { URL } from 'node:url';
import console from 'node:console';
const stars=[
 ['Dubhe','11 03 43.67152','61 45 03.7249','https://simbad.u-strasbg.fr/simbad/sim-id?Ident=dubhe&submit=submit+id'],
 ['Merak','11 01 50.4797515135','56 22 56.761138187','https://simbad.idia.ac.za/simbad/sim-ref?bibcode=1996MNRAS.280..130A&simbo=on'],
 ['Phecda','11 53 49.8473166','53 41 41.135025','https://simbad.u-strasbg.fr/simbad/sim-id?Ident=Phecda'],
 ['Megrez','12 15 25.5598467041','57 01 57.421119850','https://simbad.u-strasbg.fr/simbad/sim-basic?Ident=Megrez'],
 ['Alioth','12 54 01.7495922','55 57 35.362645','https://simbad.u-strasbg.fr/simbad/sim-id?Ident=ALIOTH'],
 ['Mizar','13 23 55.54048','54 55 31.2671','https://simbad.harvard.edu/simbad/sim-id?Ident=Mizar'],
 ['Alkaid','13 47 32.43776','49 18 47.7602','https://simbad.u-strasbg.fr/simbad/sim-id?Ident=Alkaid&protocol=html'],
].map(([name,ra,dec,source])=>{const sex=s=>{const a=s.split(' ').map(Number);return a[0]+a[1]/60+a[2]/3600;};return {name,raSexagesimal:ra,decSexagesimal:dec,raDegrees:sex(ra)*15,decDegrees:sex(dec),source};});
const rad=Math.PI/180,ra0=185*rad,dec0=56*rad,rotation=30*rad;
for(const s of stars){const a=s.raDegrees*rad,d=s.decDegrees*rad,den=Math.sin(dec0)*Math.sin(d)+Math.cos(dec0)*Math.cos(d)*Math.cos(a-ra0);const east=Math.cos(d)*Math.sin(a-ra0)/den,north=(Math.cos(dec0)*Math.sin(d)-Math.sin(dec0)*Math.cos(d)*Math.cos(a-ra0))/den;const x=-east,y=-north;s.tangentEast=east;s.tangentNorth=north;s.rotatedX=x*Math.cos(rotation)-y*Math.sin(rotation);s.rotatedY=x*Math.sin(rotation)+y*Math.cos(rotation);}
const xs=stars.map(s=>s.rotatedX),ys=stars.map(s=>s.rotatedY),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
const scale=Math.min(770/(maxX-minX),285/(maxY-minY)),offsetX=627-scale*(minX+maxX)/2,offsetY=335-scale*(minY+maxY)/2;
for(const s of stars){s.pixelX=scale*s.rotatedX+offsetX;s.pixelY=scale*s.rotatedY+offsetY;}
const record={epoch:'ICRS J2000 catalog positions; no epoch propagation',retrieved:'2026-12-01',projection:'Gnomonic',centerRaDegrees:185,centerDecDegrees:56,handedness:'north up and east left before screen rotation: x=-east,y=-north',rotationClockwiseDegrees:30,uniformPixelsPerTangentUnit:scale,offsetX,offsetY,axisStretch:false,oldMaskRadius:56,newMaskRadius:48,protectedRows:'y>=550',oldCenters:[{x:288,y:299},{x:410,y:272},{x:548,y:318},{x:678,y:371},{x:935,y:342},{x:697,y:488},{x:894,y:494}],stars};
writeFileSync(new URL('./coordinate-transform.json',import.meta.url),JSON.stringify(record,null,2)+'\n');
console.log(stars.map(s=>({name:s.name,x:s.pixelX,y:s.pixelY})));
