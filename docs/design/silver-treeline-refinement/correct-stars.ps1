param([string]$Directory=$PSScriptRoot)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing.Common,System.Drawing.Primitives,System.Private.Windows.Core,System.Private.Windows.GdiPlus -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Imaging;
public class StarRaster {
 public static double[] Solve(double[,] a,double[] b){ int n=b.Length;for(int k=0;k<n;k++){int p=k;for(int i=k+1;i<n;i++)if(Math.Abs(a[i,k])>Math.Abs(a[p,k]))p=i;for(int j=k;j<n;j++){double v=a[k,j];a[k,j]=a[p,j];a[p,j]=v;}double t=b[k];b[k]=b[p];b[p]=t;double d=a[k,k];for(int j=k;j<n;j++)a[k,j]/=d;b[k]/=d;for(int i=0;i<n;i++){if(i==k)continue;double f=a[i,k];for(int j=k;j<n;j++)a[i,j]-=f*a[k,j];b[i]-=f*b[k];}}return b;}
 static double[] Basis(double x,double y){return new double[]{1,x,y,x*x,x*y,y*y};}
 static double Pred(double[] p,double x,double y){var q=Basis(x,y);double v=0;for(int k=0;k<6;k++)v+=p[k]*q[k];return v;}
 static int Clamp(double v){return Math.Max(0,Math.Min(255,(int)Math.Round(v)));}
 public static long[] Run(string original,string output,string maskfile,double[] oldxy,double[] newxy){
 using(var src=new Bitmap(original))using(var dst=new Bitmap(src))using(var mask=new Bitmap(src.Width,src.Height)){
 int w=src.Width,h=src.Height,n=oldxy.Length/2;var fits=new double[n,3][];
 // Quadratic smooth-sky fit over a local annulus, rejecting small bright background stars.
 for(int s=0;s<n;s++){double cx=oldxy[s*2],cy=oldxy[s*2+1];for(int c=0;c<3;c++){double[] fit=null;for(int pass=0;pass<3;pass++){var a=new double[6,6];var b=new double[6];for(int y=(int)cy-76;y<cy+77;y++)for(int x=(int)cx-76;x<cx+77;x++){double dx=(x-cx)/60,dy=(y-cy)/60,r=Math.Sqrt(dx*dx+dy*dy);if(r<1||r>1.25||x<0||y<0||x>=w||y>=h)continue;var px=src.GetPixel(x,y);double value=c==0?px.R:c==1?px.G:px.B;if(fit!=null&&Math.Abs(value-Pred(fit,dx,dy))>4)continue;var q=Basis(dx,dy);for(int i=0;i<6;i++){b[i]+=q[i]*value;for(int j=0;j<6;j++)a[i,j]+=q[i]*q[j];}}fit=Solve(a,b);}fits[s,c]=fit;}}
 // Erase only each radius-56 old-star disk, feathering the outer 10 pixels.
 for(int s=0;s<n;s++){double cx=oldxy[s*2],cy=oldxy[s*2+1];for(int y=(int)cy-56;y<=cy+56;y++)for(int x=(int)cx-56;x<=cx+56;x++){double dx=x-cx,dy=y-cy,r=Math.Sqrt(dx*dx+dy*dy);if(r>=56)continue;double mix=r<46?1:(56-r)/10;mix=mix*mix*(3-2*mix);var px=dst.GetPixel(x,y);dst.SetPixel(x,y,Color.FromArgb(255,Clamp(px.R*(1-mix)+Pred(fits[s,0],dx/60,dy/60)*mix),Clamp(px.G*(1-mix)+Pred(fits[s,1],dx/60,dy/60)*mix),Clamp(px.B*(1-mix)+Pred(fits[s,2],dx/60,dy/60)*mix)));mask.SetPixel(x,y,Color.Red);}}
 // Transplant residual light from the same original small four-point star, with subpixel placement.
 int sprite=1;double sx=oldxy[sprite*2],sy=oldxy[sprite*2+1];
 for(int s=0;s<n;s++){double cx=newxy[s*2],cy=newxy[s*2+1];for(int y=(int)Math.Floor(cy)-48;y<=cy+48;y++)for(int x=(int)Math.Floor(cx)-48;x<=cx+48;x++){double dx=x-cx,dy=y-cy,r=Math.Sqrt(dx*dx+dy*dy);if(r>=48)continue;double fx=sx+dx,fy=sy+dy;int ix=(int)Math.Floor(fx),iy=(int)Math.Floor(fy);double tx=fx-ix,ty=fy-iy;double[] light=new double[3];for(int yy=0;yy<2;yy++)for(int xx=0;xx<2;xx++){var px=src.GetPixel(ix+xx,iy+yy);double weight=(xx==0?1-tx:tx)*(yy==0?1-ty:ty);double ax=(ix+xx-sx)/60,ay=(iy+yy-sy)/60;light[0]+=weight*Math.Max(0,px.R-Pred(fits[sprite,0],ax,ay));light[1]+=weight*Math.Max(0,px.G-Pred(fits[sprite,1],ax,ay));light[2]+=weight*Math.Max(0,px.B-Pred(fits[sprite,2],ax,ay));}double feather=r<38?1:(48-r)/10;var bg=dst.GetPixel(x,y);dst.SetPixel(x,y,Color.FromArgb(255,Clamp(bg.R+light[0]*feather),Clamp(bg.G+light[1]*feather),Clamp(bg.B+light[2]*feather)));mask.SetPixel(x,y,Color.Lime);}}
 long changed=0,outside=0,bottom=0;for(int y=0;y<h;y++)for(int x=0;x<w;x++){if(src.GetPixel(x,y).ToArgb()!=dst.GetPixel(x,y).ToArgb()){changed++;if(mask.GetPixel(x,y).A==0)outside++;if(y>=550)bottom++;}}
 dst.Save(output,ImageFormat.Png);mask.Save(maskfile,ImageFormat.Png);return new long[]{w,h,changed,outside,bottom};}}
}
"@
$record=Get-Content (Join-Path $Directory 'coordinate-transform.json') -Raw | ConvertFrom-Json
$old=[double[]]($record.oldCenters | ForEach-Object { $_.x; $_.y })
$new=[double[]]($record.stars | ForEach-Object { $_.pixelX; $_.pixelY })
$result=[StarRaster]::Run((Join-Path $Directory 'silver-treeline-big-dipper.png'),(Join-Path $Directory 'silver-treeline-catalog-corrected.png'),(Join-Path $Directory 'edit-mask.png'),$old,$new)
@{width=$result[0];height=$result[1];changedPixels=$result[2];changedOutsideMask=$result[3];changedAtOrBelowRow550=$result[4];originalSha256=(Get-FileHash (Join-Path $Directory 'silver-treeline-big-dipper.png')).Hash;correctedSha256=(Get-FileHash (Join-Path $Directory 'silver-treeline-catalog-corrected.png')).Hash} | ConvertTo-Json | Set-Content (Join-Path $Directory 'pixel-verification.json')
Get-Content (Join-Path $Directory 'pixel-verification.json')
