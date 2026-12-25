(()=>{var Zi=1;var Ji=3;var Hn=0,kn=1,Wn=2,Xn=3,qn=4,Yn=5,Zn=6,Jn=7,$i=0,Ki=1,Qi=2;var di=1,fi=2,pi=3,mi=4,gi=5,_i=6,xi=7;var vi=300;var ji=302;var $n=1e3,Le=1001,Kn=1002;var ts=1006;var es=1008;var ns=1009;var is=1015;var ss=1023;var Ue=2300,an=2301,sn=2302,Qn=2303,jn=2400,ti=2401,ei=2402;var yi="",Rt="srgb",ni="srgb-linear",ii="linear",rn="srgb";var rs=35044;var De=2e3,si=2001;function Is(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}var Ps={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Ps.Float16Array=Float16Array);function Ls(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function ri(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}var Pi={},on=null;function as(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function dt(...i){i=as(i);let t="THREE."+i.shift();if(on)on("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function it(...i){i=as(i);let t="THREE."+i.shift();if(on)on("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function $t(...i){let t=i.join(" ");t in Pi||(Pi[t]=!0,dt(...i))}var Ds={[Hn]:Hn,[Wn]:Zn,[qn]:qn,[Xn]:Yn,[kn]:kn,[Zn]:Wn,[Jn]:Jn,[Yn]:Xn},le=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},pt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var vl=Math.PI/180,Ns=180/Math.PI;function wn(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(pt[i&255]+pt[i>>8&255]+pt[i>>16&255]+pt[i>>24&255]+"-"+pt[t&255]+pt[t>>8&255]+"-"+pt[t>>16&15|64]+pt[t>>24&255]+"-"+pt[e&63|128]+pt[e>>8&255]+"-"+pt[e>>16&255]+pt[e>>24&255]+pt[n&255]+pt[n>>8&255]+pt[n>>16&255]+pt[n>>24&255]).toLowerCase()}function H(i,t,e){return Math.max(t,Math.min(e,i))}function Us(i,t){return(i%t+t)%t}function In(i,t,e){return(1-e)*i+e*t}function Mi(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Fs(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Mi(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function Os(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Mi(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var ut=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=H(this.x,t.x,e.x),this.y=H(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=H(this.x,t,e),this.y=H(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(H(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ct=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],d=r[a+0],p=r[a+1],f=r[a+2],m=r[a+3];if(u!==m||l!==d||c!==p||h!==f){let g=l*d+c*p+h*f+u*m;g<0&&(d=-d,p=-p,f=-f,m=-m,g=-g);let _=1-o;if(g<.9995){let x=Math.acos(g),y=Math.sin(x);_=Math.sin(_*x)/y,o=Math.sin(o*x)/y,l=l*_+d*o,c=c*_+p*o,h=h*_+f*o,u=u*_+m*o}else{l=l*_+d*o,c=c*_+p*o,h=h*_+f*o,u=u*_+m*o;let x=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=x,c*=x,h*=x,u*=x}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[a],d=r[a+1],p=r[a+2],f=r[a+3];return t[e]=o*f+h*u+l*p-c*d,t[e+1]=l*f+h*d+c*u-o*p,t[e+2]=c*f+h*p+o*d-l*u,t[e+3]=h*f-o*u-l*d-c*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),u=o(r/2),d=l(n/2),p=l(s/2),f=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*p*f,this._y=c*p*u-d*h*f,this._z=c*h*f+d*p*u,this._w=c*h*u-d*p*f;break;case"YXZ":this._x=d*h*u+c*p*f,this._y=c*p*u-d*h*f,this._z=c*h*f-d*p*u,this._w=c*h*u+d*p*f;break;case"ZXY":this._x=d*h*u-c*p*f,this._y=c*p*u+d*h*f,this._z=c*h*f+d*p*u,this._w=c*h*u-d*p*f;break;case"ZYX":this._x=d*h*u-c*p*f,this._y=c*p*u+d*h*f,this._z=c*h*f-d*p*u,this._w=c*h*u+d*p*f;break;case"YZX":this._x=d*h*u+c*p*f,this._y=c*p*u+d*h*f,this._z=c*h*f-d*p*u,this._w=c*h*u-d*p*f;break;case"XZY":this._x=d*h*u-c*p*f,this._y=c*p*u-d*h*f,this._z=c*h*f+d*p*u,this._w=c*h*u+d*p*f;break;default:dt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+o+u;if(d>0){let p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(h-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(n>o&&n>u){let p=2*Math.sqrt(1+n-o-u);this._w=(h-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>u){let p=2*Math.sqrt(1+o-n-u);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+h)/p}else{let p=2*Math.sqrt(1+u-n-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(H(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},I=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Li.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Li.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),h=2*(o*e-r*s),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=H(this.x,t.x,e.x),this.y=H(this.y,t.y,e.y),this.z=H(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=H(this.x,t,e),this.y=H(this.y,t,e),this.z=H(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Pn.copy(this).projectOnVector(t),this.sub(Pn)}reflect(t){return this.sub(Pn.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(H(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Pn=new I,Li=new Ct,F=class{static{this.prototype.isMatrix3=!0}constructor(t,e,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],p=n[5],f=n[8],m=s[0],g=s[3],_=s[6],x=s[1],y=s[4],v=s[7],M=s[2],T=s[5],E=s[8];return r[0]=a*m+o*x+l*M,r[3]=a*g+o*y+l*T,r[6]=a*_+o*v+l*E,r[1]=c*m+h*x+u*M,r[4]=c*g+h*y+u*T,r[7]=c*_+h*v+u*E,r[2]=d*m+p*x+f*M,r[5]=d*g+p*y+f*T,r[8]=d*_+p*v+f*E,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,p=c*r-a*l,f=e*u+n*d+s*p;if(f===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/f;return t[0]=u*m,t[1]=(s*c-h*n)*m,t[2]=(o*n-s*a)*m,t[3]=d*m,t[4]=(h*e-s*l)*m,t[5]=(s*r-o*e)*m,t[6]=p*m,t[7]=(n*l-c*e)*m,t[8]=(a*e-n*r)*m,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return $t("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Ln.makeScale(t,e)),this}rotate(t){return $t("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Ln.makeRotation(-t)),this}translate(t,e){return $t("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Ln.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Ln=new F,Di=new F().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ni=new F().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Bs(){let i={enabled:!0,workingColorSpace:ni,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===rn&&(s.r=Xt(s.r),s.g=Xt(s.g),s.b=Xt(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===rn&&(s.r=Se(s.r),s.g=Se(s.g),s.b=Se(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===yi?ii:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[ni]:{primaries:t,whitePoint:n,transfer:ii,toXYZ:Di,fromXYZ:Ni,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Rt},outputColorSpaceConfig:{drawingBufferColorSpace:Rt}},[Rt]:{primaries:t,whitePoint:n,transfer:rn,toXYZ:Di,fromXYZ:Ni,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Rt}}}),i}var Et=Bs();function Xt(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Se(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var fe,ln=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{fe===void 0&&(fe=ri("canvas")),fe.width=t.width,fe.height=t.height;let s=fe.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=fe}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=ri("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Xt(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Xt(e[n]/255)*255):e[n]=Xt(e[n]);return{data:e,width:t.width,height:t.height}}else return dt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},zs=0,cn=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:zs++}),this.uuid=wn(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Dn(s[a].image)):r.push(Dn(s[a]))}else r=Dn(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Dn(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?ln.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(dt("Texture: Unable to serialize Texture."),{})}var Vs=0,Nn=new I,be=class i extends le{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Le,s=Le,r=ts,a=es,o=ss,l=ns,c=i.DEFAULT_ANISOTROPY,h=yi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Vs++}),this.uuid=wn(),this.name="",this.source=new cn(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ut(0,0),this.repeat=new ut(1,1),this.center=new ut(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new F,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Nn).x}get height(){return this.source.getSize(Nn).y}get depth(){return this.source.getSize(Nn).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){dt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){dt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==vi)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case $n:t.x=t.x-Math.floor(t.x);break;case Le:t.x=t.x<0?0:1;break;case Kn:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case $n:t.y=t.y-Math.floor(t.y);break;case Le:t.y=t.y<0?0:1;break;case Kn:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};be.DEFAULT_IMAGE=null;be.DEFAULT_MAPPING=vi;be.DEFAULT_ANISOTROPY=1;var ai=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=H(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],p=l[5],f=l[9],m=l[2],g=l[6],_=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-m)<.01&&Math.abs(f-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+m)<.1&&Math.abs(f+g)<.1&&Math.abs(c+p+_-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let y=(c+1)/2,v=(p+1)/2,M=(_+1)/2,T=(h+d)/4,E=(u+m)/4,C=(f+g)/4;return y>v&&y>M?y<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(y),s=T/n,r=E/n):v>M?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=T/s,r=C/s):M<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(M),n=E/r,s=C/r),this.set(n,s,r,e),this}let x=Math.sqrt((g-f)*(g-f)+(u-m)*(u-m)+(d-h)*(d-h));return Math.abs(x)<.001&&(x=1),this.x=(g-f)/x,this.y=(u-m)/x,this.z=(d-h)/x,this.w=Math.acos((c+p+_-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=H(this.x,t.x,e.x),this.y=H(this.y,t.y,e.y),this.z=H(this.z,t.z,e.z),this.w=H(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=H(this.x,t,e),this.y=H(this.y,t,e),this.z=H(this.z,t,e),this.w=H(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var gt=class i{static{this.prototype.isMatrix4=!0}constructor(t,e,n,s,r,a,o,l,c,h,u,d,p,f,m,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,h,u,d,p,f,m,g)}set(t,e,n,s,r,a,o,l,c,h,u,d,p,f,m,g){let _=this.elements;return _[0]=t,_[4]=e,_[8]=n,_[12]=s,_[1]=r,_[5]=a,_[9]=o,_[13]=l,_[2]=c,_[6]=h,_[10]=u,_[14]=d,_[3]=p,_[7]=f,_[11]=m,_[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/pe.setFromMatrixColumn(t,0).length(),r=1/pe.setFromMatrixColumn(t,1).length(),a=1/pe.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let d=a*h,p=a*u,f=o*h,m=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=p+f*c,e[5]=d-m*c,e[9]=-o*l,e[2]=m-d*c,e[6]=f+p*c,e[10]=a*l}else if(t.order==="YXZ"){let d=l*h,p=l*u,f=c*h,m=c*u;e[0]=d+m*o,e[4]=f*o-p,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=p*o-f,e[6]=m+d*o,e[10]=a*l}else if(t.order==="ZXY"){let d=l*h,p=l*u,f=c*h,m=c*u;e[0]=d-m*o,e[4]=-a*u,e[8]=f+p*o,e[1]=p+f*o,e[5]=a*h,e[9]=m-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let d=a*h,p=a*u,f=o*h,m=o*u;e[0]=l*h,e[4]=f*c-p,e[8]=d*c+m,e[1]=l*u,e[5]=m*c+d,e[9]=p*c-f,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let d=a*l,p=a*c,f=o*l,m=o*c;e[0]=l*h,e[4]=m-d*u,e[8]=f*u+p,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=p*u+f,e[10]=d-m*u}else if(t.order==="XZY"){let d=a*l,p=a*c,f=o*l,m=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+m,e[5]=a*h,e[9]=p*u-f,e[2]=f*u-p,e[6]=o*h,e[10]=m*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Gs,t,Hs)}lookAt(t,e,n){let s=this.elements;return Mt.subVectors(t,e),Mt.lengthSq()===0&&(Mt.z=1),Mt.normalize(),Yt.crossVectors(n,Mt),Yt.lengthSq()===0&&(Math.abs(n.z)===1?Mt.x+=1e-4:Mt.z+=1e-4,Mt.normalize(),Yt.crossVectors(n,Mt)),Yt.normalize(),Xe.crossVectors(Mt,Yt),s[0]=Yt.x,s[4]=Xe.x,s[8]=Mt.x,s[1]=Yt.y,s[5]=Xe.y,s[9]=Mt.y,s[2]=Yt.z,s[6]=Xe.z,s[10]=Mt.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],p=n[13],f=n[2],m=n[6],g=n[10],_=n[14],x=n[3],y=n[7],v=n[11],M=n[15],T=s[0],E=s[4],C=s[8],A=s[12],N=s[1],P=s[5],R=s[9],O=s[13],S=s[2],b=s[6],D=s[10],U=s[14],z=s[3],W=s[7],B=s[11],G=s[15];return r[0]=a*T+o*N+l*S+c*z,r[4]=a*E+o*P+l*b+c*W,r[8]=a*C+o*R+l*D+c*B,r[12]=a*A+o*O+l*U+c*G,r[1]=h*T+u*N+d*S+p*z,r[5]=h*E+u*P+d*b+p*W,r[9]=h*C+u*R+d*D+p*B,r[13]=h*A+u*O+d*U+p*G,r[2]=f*T+m*N+g*S+_*z,r[6]=f*E+m*P+g*b+_*W,r[10]=f*C+m*R+g*D+_*B,r[14]=f*A+m*O+g*U+_*G,r[3]=x*T+y*N+v*S+M*z,r[7]=x*E+y*P+v*b+M*W,r[11]=x*C+y*R+v*D+M*B,r[15]=x*A+y*O+v*U+M*G,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],p=t[14],f=t[3],m=t[7],g=t[11],_=t[15],x=l*p-c*d,y=o*p-c*u,v=o*d-l*u,M=a*p-c*h,T=a*d-l*h,E=a*u-o*h;return e*(m*x-g*y+_*v)-n*(f*x-g*M+_*T)+s*(f*y-m*M+_*E)-r*(f*v-m*T+g*E)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-n*(r*h-o*l)+s*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],p=t[11],f=t[12],m=t[13],g=t[14],_=t[15],x=e*o-n*a,y=e*l-s*a,v=e*c-r*a,M=n*l-s*o,T=n*c-r*o,E=s*c-r*l,C=h*m-u*f,A=h*g-d*f,N=h*_-p*f,P=u*g-d*m,R=u*_-p*m,O=d*_-p*g,S=x*O-y*R+v*P+M*N-T*A+E*C;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let b=1/S;return t[0]=(o*O-l*R+c*P)*b,t[1]=(s*R-n*O-r*P)*b,t[2]=(m*E-g*T+_*M)*b,t[3]=(d*T-u*E-p*M)*b,t[4]=(l*N-a*O-c*A)*b,t[5]=(e*O-s*N+r*A)*b,t[6]=(g*v-f*E-_*y)*b,t[7]=(h*E-d*v+p*y)*b,t[8]=(a*R-o*N+c*C)*b,t[9]=(n*N-e*R-r*C)*b,t[10]=(f*T-m*v+_*x)*b,t[11]=(u*v-h*T-p*x)*b,t[12]=(o*A-a*P-l*C)*b,t[13]=(e*P-n*A+s*C)*b,t[14]=(m*y-f*M-g*x)*b,t[15]=(h*M-u*y+d*x)*b,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,p=r*h,f=r*u,m=a*h,g=a*u,_=o*u,x=l*c,y=l*h,v=l*u,M=n.x,T=n.y,E=n.z;return s[0]=(1-(m+_))*M,s[1]=(p+v)*M,s[2]=(f-y)*M,s[3]=0,s[4]=(p-v)*T,s[5]=(1-(d+_))*T,s[6]=(g+x)*T,s[7]=0,s[8]=(f+y)*E,s[9]=(g-x)*E,s[10]=(1-(d+m))*E,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=pe.set(s[0],s[1],s[2]).length(),o=pe.set(s[4],s[5],s[6]).length(),l=pe.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Lt.copy(this);let c=1/a,h=1/o,u=1/l;return Lt.elements[0]*=c,Lt.elements[1]*=c,Lt.elements[2]*=c,Lt.elements[4]*=h,Lt.elements[5]*=h,Lt.elements[6]*=h,Lt.elements[8]*=u,Lt.elements[9]*=u,Lt.elements[10]*=u,e.setFromRotationMatrix(Lt),n.x=a,n.y=o,n.z=l,this}makePerspective(t,e,n,s,r,a,o=De,l=!1){let c=this.elements,h=2*r/(e-t),u=2*r/(n-s),d=(e+t)/(e-t),p=(n+s)/(n-s),f,m;if(l)f=r/(a-r),m=a*r/(a-r);else if(o===De)f=-(a+r)/(a-r),m=-2*a*r/(a-r);else if(o===si)f=-a/(a-r),m=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=f,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=De,l=!1){let c=this.elements,h=2/(e-t),u=2/(n-s),d=-(e+t)/(e-t),p=-(n+s)/(n-s),f,m;if(l)f=1/(a-r),m=a/(a-r);else if(o===De)f=-2/(a-r),m=-(a+r)/(a-r);else if(o===si)f=-1/(a-r),m=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=f,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},pe=new I,Lt=new gt,Gs=new I(0,0,0),Hs=new I(1,1,1),Yt=new I,Xe=new I,Mt=new I,Ui=new gt,Fi=new Ct,Kt=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],p=s[10];switch(e){case"XYZ":this._y=Math.asin(H(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-H(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(H(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-H(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(H(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-H(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:dt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Ui.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Ui,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Fi.setFromEuler(this),this.setFromQuaternion(Fi,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Kt.DEFAULT_ORDER="XYZ";var hn=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},ks=0,Oi=new I,me=new Ct,kt=new gt,qe=new I,Re=new I,Ws=new I,Xs=new Ct,Bi=new I(1,0,0),zi=new I(0,1,0),Vi=new I(0,0,1),Gi={type:"added"},qs={type:"removed"},ge={type:"childadded",child:null},Un={type:"childremoved",child:null},Fn=!0,On=!0,Fe=class i extends le{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ks++}),this.uuid=wn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new I,e=new Kt,n=new Ct,s=new I(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new gt},normalMatrix:{value:new F}}),this.matrix=new gt,this.matrixWorld=new gt,this.matrixAutoUpdate=Fn,this.matrixWorldAutoUpdate=On,this.matrixWorldNeedsUpdate=!1,this.layers=new hn,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return me.setFromAxisAngle(t,e),this.quaternion.multiply(me),this}rotateOnWorldAxis(t,e){return me.setFromAxisAngle(t,e),this.quaternion.premultiply(me),this}rotateX(t){return this.rotateOnAxis(Bi,t)}rotateY(t){return this.rotateOnAxis(zi,t)}rotateZ(t){return this.rotateOnAxis(Vi,t)}translateOnAxis(t,e){return Oi.copy(t).applyQuaternion(this.quaternion),this.position.add(Oi.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Bi,t)}translateY(t){return this.translateOnAxis(zi,t)}translateZ(t){return this.translateOnAxis(Vi,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(kt.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?qe.copy(t):qe.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Re.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?kt.lookAt(Re,qe,this.up):kt.lookAt(qe,Re,this.up),this.quaternion.setFromRotationMatrix(kt),s&&(kt.extractRotation(s.matrixWorld),me.setFromRotationMatrix(kt),this.quaternion.premultiply(me.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(it("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Gi),ge.child=t,this.dispatchEvent(ge),ge.child=null):it("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(qs),Un.child=t,this.dispatchEvent(Un),Un.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),kt.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),kt.multiply(t.parent.matrixWorld)),t.applyMatrix4(kt),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Gi),ge.child=t,this.dispatchEvent(ge),ge.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Re,t,Ws),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Re,Xs,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),p=a(t.animations),f=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),p.length>0&&(n.animations=p),f.length>0&&(n.nodes=f)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return $t('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Fn}static set DEFAULT_MATRIX_AUTO_UPDATE(t){$t('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Fn=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return $t('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),On}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){$t('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),On=t}};Fe.DEFAULT_UP=new I(0,1,0);var os={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Dt={h:0,s:0,l:0},re={h:0,s:0,l:0};function Bn(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var ht=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Rt){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Et.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=Et.workingColorSpace){return this.r=t,this.g=e,this.b=n,Et.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=Et.workingColorSpace){if(t=Us(t,1),e=H(e,0,1),n=H(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Bn(a,r,t+1/3),this.g=Bn(a,r,t),this.b=Bn(a,r,t-1/3)}return Et.colorSpaceToWorking(this,s),this}setStyle(t,e=Rt){function n(r){r!==void 0&&parseFloat(r)<1&&dt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:dt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);dt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Rt){let n=os[t.toLowerCase()];return n!==void 0?this.setHex(n,e):dt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Xt(t.r),this.g=Xt(t.g),this.b=Xt(t.b),this}copyLinearToSRGB(t){return this.r=Se(t.r),this.g=Se(t.g),this.b=Se(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Rt){return Et.workingToColorSpace(mt.copy(this),t),Math.round(H(mt.r*255,0,255))*65536+Math.round(H(mt.g*255,0,255))*256+Math.round(H(mt.b*255,0,255))}getHexString(t=Rt){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Et.workingColorSpace){Et.workingToColorSpace(mt.copy(this),e);let n=mt.r,s=mt.g,r=mt.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Et.workingColorSpace){return Et.workingToColorSpace(mt.copy(this),e),t.r=mt.r,t.g=mt.g,t.b=mt.b,t}getStyle(t=Rt){Et.workingToColorSpace(mt.copy(this),t);let e=mt.r,n=mt.g,s=mt.b;return t!==Rt?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Dt),this.setHSL(Dt.h+t,Dt.s+e,Dt.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Dt),t.getHSL(re),Dt.s===0&&(Dt.h=re.h),re.s===0&&(re.h=Dt.h);let n=In(Dt.h,re.h,e),s=In(Dt.s,re.s,e),r=In(Dt.l,re.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},mt=new ht;ht.NAMES=os;var Qt=class{constructor(t=new I(1/0,1/0,1/0),e=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Nt.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Nt.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Nt.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Nt):Nt.fromBufferAttribute(r,a),Nt.applyMatrix4(t.matrixWorld),this.expandByPoint(Nt);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ye.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ye.copy(n.boundingBox)),Ye.applyMatrix4(t.matrixWorld),this.union(Ye)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,Nt),Nt.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(Ce),Ze.subVectors(this.max,Ce),_e.subVectors(t.a,Ce),xe.subVectors(t.b,Ce),ve.subVectors(t.c,Ce),!zn(Ys,_e,xe,ve,Ze)))return!1;Zt.subVectors(xe,_e),Jt.subVectors(ve,xe),ae.subVectors(_e,ve);let e=[0,-Zt.z,Zt.y,0,-Jt.z,Jt.y,0,-ae.z,ae.y,Zt.z,0,-Zt.x,Jt.z,0,-Jt.x,ae.z,0,-ae.x,-Zt.y,Zt.x,0,-Jt.y,Jt.x,0,-ae.y,ae.x,0];return zn(e,_e,xe,ve,Ze)?(Je.crossVectors(Zt,Jt),e=[Je.x,Je.y,Je.z],zn(e,_e,xe,ve,Ze)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Nt).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Nt).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Wt[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Wt[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Wt[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Wt[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Wt[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Wt[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Wt[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Wt[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Wt),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Wt=[new I,new I,new I,new I,new I,new I,new I,new I],Nt=new I,Ye=new Qt,_e=new I,xe=new I,ve=new I,Zt=new I,Jt=new I,ae=new I,Ce=new I,Ze=new I,Je=new I,oe=new I,Ys=[1,0,0,0,1,0,0,0,1];function zn(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){oe.fromArray(i,r);let o=s.x*Math.abs(oe.x)+s.y*Math.abs(oe.y)+s.z*Math.abs(oe.z),l=t.dot(oe),c=e.dot(oe),h=n.dot(oe);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var ct=new I,$e=new ut,Zs=0,bt=class extends le{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Zs++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=rs,this.updateRanges=[],this.gpuType=is,this.version=0,this._normalizationScale=t!==void 0?Mi(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)$e.fromBufferAttribute(this,e),$e.applyMatrix3(t),this.setXY(e,$e.x,$e.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ct.fromBufferAttribute(this,e),ct.applyMatrix3(t),this.setXYZ(e,ct.x,ct.y,ct.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ct.fromBufferAttribute(this,e),ct.applyMatrix4(t),this.setXYZ(e,ct.x,ct.y,ct.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ct.fromBufferAttribute(this,e),ct.applyNormalMatrix(t),this.setXYZ(e,ct.x,ct.y,ct.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ct.fromBufferAttribute(this,e),ct.transformDirection(t),this.setXYZ(e,ct.x,ct.y,ct.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Fs(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Os(t,this.array)}};var un=class extends bt{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var dn=class extends bt{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ce=class extends bt{constructor(t,e,n){super(new Float32Array(t),e,n)}},Js=new Qt,Ie=new I,Vn=new I,fn=class{constructor(t=new I,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Js.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Ie.subVectors(t,this.center);let e=Ie.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Ie,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Vn.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Ie.copy(t.center).add(Vn)),this.expandByPoint(Ie.copy(t.center).sub(Vn))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},$s=0,At=new gt,Gn=new Fe,ye=new I,St=new Qt,Pe=new Qt,Bt=new I,Ke=new I,Qe=new I,Oe=class i extends le{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:$s++}),this.uuid=wn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Is(t)?dn:un)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new F().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return At.makeRotationFromQuaternion(t),this.applyMatrix4(At),this}rotateX(t){return At.makeRotationX(t),this.applyMatrix4(At),this}rotateY(t){return At.makeRotationY(t),this.applyMatrix4(At),this}rotateZ(t){return At.makeRotationZ(t),this.applyMatrix4(At),this}translate(t,e,n){return At.makeTranslation(t,e,n),this.applyMatrix4(At),this}scale(t,e,n){return At.makeScale(t,e,n),this.applyMatrix4(At),this}lookAt(t){return Gn.lookAt(t),Gn.updateMatrix(),this.applyMatrix4(Gn.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ye).negate(),this.translate(ye.x,ye.y,ye.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ce(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&dt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Qt);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){it("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];St.setFromBufferAttribute(r),this.morphTargetsRelative?(Ke.addVectors(this.boundingBox.min,St.min),Qe.addVectors(this.boundingBox.max,St.max),this.boundingBox.expandByPoint(Ke),this.boundingBox.expandByPoint(Qe)):(this.boundingBox.expandByPoint(St.min),this.boundingBox.expandByPoint(St.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&it('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new fn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){it("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new I,1/0);return}if(t){let n=this.boundingSphere.center;if(St.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Pe.setFromBufferAttribute(o),this.morphTargetsRelative?(Ke.addVectors(St.min,Pe.min),Qe.addVectors(St.max,Pe.max),St.expandByPoint(Ke),St.expandByPoint(Qe)):(St.expandByPoint(Pe.min),St.expandByPoint(Pe.max))}St.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)Bt.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Bt));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Bt.fromBufferAttribute(o,c),l&&(ye.fromBufferAttribute(t,c),Bt.add(ye)),s=Math.max(s,n.distanceToSquared(Bt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&it('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){it("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new bt(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let A=0;A<n.count;A++)o[A]=new I,l[A]=new I;let h=new I,u=new I,d=new I,p=new ut,f=new ut,m=new ut,g=new I,_=new I;function x(A,N,P){c[A]=c[N]=c[P]=1,h.fromBufferAttribute(n,A),u.fromBufferAttribute(n,N),d.fromBufferAttribute(n,P),p.fromBufferAttribute(r,A),f.fromBufferAttribute(r,N),m.fromBufferAttribute(r,P),u.sub(h),d.sub(h),f.sub(p),m.sub(p);let R=1/(f.x*m.y-m.x*f.y);isFinite(R)&&(g.copy(u).multiplyScalar(m.y).addScaledVector(d,-f.y).multiplyScalar(R),_.copy(d).multiplyScalar(f.x).addScaledVector(u,-m.x).multiplyScalar(R),o[A].add(g),o[N].add(g),o[P].add(g),l[A].add(_),l[N].add(_),l[P].add(_))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let A=0,N=y.length;A<N;++A){let P=y[A],R=P.start,O=P.count;for(let S=R,b=Math.min(t.count,R+O);S<b;S+=3)x(t.getX(S+0),t.getX(S+1),t.getX(S+2))}let v=new I,M=new I,T=new I,E=new I;function C(A){T.fromBufferAttribute(s,A),E.copy(T);let N=o[A];v.copy(N),v.sub(T.multiplyScalar(T.dot(N))).normalize(),v.lengthSq()===0&&(Math.abs(E.x)<.9?v.set(1,0,0):v.set(0,1,0),v.crossVectors(E,v).normalize()),M.crossVectors(E,N);let R=M.dot(l[A])<0?-1:1;a.setXYZW(A,v.x,v.y,v.z,R)}for(let A=0,N=n.count;A<N;++A)c[A]&&C(A);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new bt(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,p=n.count;d<p;d++)n.setXYZ(d,0,0,0);let s=new I,r=new I,a=new I,o=new I,l=new I,c=new I,h=new I,u=new I;if(t)for(let d=0,p=t.count;d<p;d+=3){let f=t.getX(d+0),m=t.getX(d+1),g=t.getX(d+2);s.fromBufferAttribute(e,f),r.fromBufferAttribute(e,m),a.fromBufferAttribute(e,g),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,f),l.fromBufferAttribute(n,m),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(m,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,p=e.count;d<p;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Bt.fromBufferAttribute(t,e),Bt.normalize(),t.setXYZ(e,Bt.x,Bt.y,Bt.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),p=0,f=0;for(let m=0,g=l.length;m<g;m++){o.isInterleavedBufferAttribute?p=l[m]*o.data.stride+o.offset:p=l[m]*h;for(let _=0;_<h;_++)d[f++]=c[p++]}return new bt(d,h,u)}if(this.index===null)return dt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],p=t(d,n);l.push(p)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let p=c[u];h.push(p.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,p=u.length;d<p;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};function Ks(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=ls(i,0,s,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=nr(i,t,r,e)),i.length>80*e){o=i[0],l=i[1];let h=o,u=l;for(let d=e;d<s;d+=e){let p=i[d],f=i[d+1];p<o&&(o=p),f<l&&(l=f),p>h&&(h=p),f>u&&(u=f)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return Be(r,a,e,o,l,c,0),a}function ls(i,t,e,n,s){let r;if(s===fr(i,t,e,n)>0)for(let a=t;a<e;a+=n)r=Hi(a/n|0,i[a],i[a+1],r);else for(let a=e-n;a>=t;a-=n)r=Hi(a/n|0,i[a],i[a+1],r);return r&&we(r,r.next)&&(Ve(r),r=r.next),r}function he(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(we(e,e.next)||at(e.prev,e,e.next)===0)){if(Ve(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Be(i,t,e,n,s,r,a){if(!i)return;!a&&r&&or(i,n,s,r);let o=i;for(;i.prev!==i.next;){let l=i.prev,c=i.next;if(r?js(i,n,s,r):Qs(i)){t.push(l.i,i.i,c.i),Ve(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=tr(he(i),t),Be(i,t,e,n,s,r,2)):a===2&&er(i,t,e,n,s,r):Be(he(i),t,e,n,s,r,1);break}}}function Qs(i){let t=i.prev,e=i,n=i.next;if(at(t,e,n)>=0)return!1;let s=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=Math.min(s,r,a),u=Math.min(o,l,c),d=Math.max(s,r,a),p=Math.max(o,l,c),f=n.next;for(;f!==t;){if(f.x>=h&&f.x<=d&&f.y>=u&&f.y<=p&&Ne(s,o,r,l,a,c,f.x,f.y)&&at(f.prev,f,f.next)>=0)return!1;f=f.next}return!0}function js(i,t,e,n){let s=i.prev,r=i,a=i.next;if(at(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,h=s.y,u=r.y,d=a.y,p=Math.min(o,l,c),f=Math.min(h,u,d),m=Math.max(o,l,c),g=Math.max(h,u,d),_=oi(p,f,t,e,n),x=oi(m,g,t,e,n),y=i.prevZ,v=i.nextZ;for(;y&&y.z>=_&&v&&v.z<=x;){if(y.x>=p&&y.x<=m&&y.y>=f&&y.y<=g&&y!==s&&y!==a&&Ne(o,h,l,u,c,d,y.x,y.y)&&at(y.prev,y,y.next)>=0||(y=y.prevZ,v.x>=p&&v.x<=m&&v.y>=f&&v.y<=g&&v!==s&&v!==a&&Ne(o,h,l,u,c,d,v.x,v.y)&&at(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=m&&y.y>=f&&y.y<=g&&y!==s&&y!==a&&Ne(o,h,l,u,c,d,y.x,y.y)&&at(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;v&&v.z<=x;){if(v.x>=p&&v.x<=m&&v.y>=f&&v.y<=g&&v!==s&&v!==a&&Ne(o,h,l,u,c,d,v.x,v.y)&&at(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function tr(i,t){let e=i;do{let n=e.prev,s=e.next.next;!we(n,s)&&hs(n,e,e.next,s)&&ze(n,s)&&ze(s,n)&&(t.push(n.i,e.i,s.i),Ve(e),Ve(e.next),e=i=s),e=e.next}while(e!==i);return he(e)}function er(i,t,e,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&hr(a,o)){let l=us(a,o);a=he(a,a.next),l=he(l,l.next),Be(a,t,e,n,s,r,0),Be(l,t,e,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function nr(i,t,e,n){let s=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*n,l=r<a-1?t[r+1]*n:i.length,c=ls(i,o,l,n,!1);c===c.next&&(c.steiner=!0),s.push(cr(c))}s.sort(ir);for(let r=0;r<s.length;r++)e=sr(s[r],e);return e}function ir(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function sr(i,t){let e=rr(i,t);if(!e)return t;let n=us(e,i);return he(n,n.next),he(e,e.next)}function rr(i,t){let e=t,n=i.x,s=i.y,r=-1/0,a;if(we(i,e))return e;do{if(we(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let u=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=n&&u>r&&(r=u,a=e.x<e.next.x?e:e.next,u===n))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;e=a;do{if(n>=e.x&&e.x>=l&&n!==e.x&&cs(s<c?n:r,s,l,c,s<c?r:n,s,e.x,e.y)){let u=Math.abs(s-e.y)/(n-e.x);ze(e,i)&&(u<h||u===h&&(e.x>a.x||e.x===a.x&&ar(a,e)))&&(a=e,h=u)}e=e.next}while(e!==o);return a}function ar(i,t){return at(i.prev,i,t.prev)<0&&at(t.next,i,i.next)<0}function or(i,t,e,n){let s=i;do s.z===0&&(s.z=oi(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,lr(s)}function lr(i){let t,e=1;do{let n=i,s;i=null;let r=null;for(t=0;n;){t++;let a=n,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(s=n,n=n.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=a}r.nextZ=null,e*=2}while(t>1);return i}function oi(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function cr(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function cs(i,t,e,n,s,r,a,o){return(s-a)*(t-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(s-a)*(n-o)}function Ne(i,t,e,n,s,r,a,o){return!(i===a&&t===o)&&cs(i,t,e,n,s,r,a,o)}function hr(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!ur(i,t)&&(ze(i,t)&&ze(t,i)&&dr(i,t)&&(at(i.prev,i,t.prev)||at(i,t.prev,t))||we(i,t)&&at(i.prev,i,i.next)>0&&at(t.prev,t,t.next)>0)}function at(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function we(i,t){return i.x===t.x&&i.y===t.y}function hs(i,t,e,n){let s=tn(at(i,t,e)),r=tn(at(i,t,n)),a=tn(at(e,n,i)),o=tn(at(e,n,t));return!!(s!==r&&a!==o||s===0&&je(i,e,t)||r===0&&je(i,n,t)||a===0&&je(e,i,n)||o===0&&je(e,t,n))}function je(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function tn(i){return i>0?1:i<0?-1:0}function ur(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&hs(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function ze(i,t){return at(i.prev,i,i.next)<0?at(i,t,i.next)>=0&&at(i,i.prev,t)>=0:at(i,t,i.prev)<0||at(i,i.next,t)<0}function dr(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function us(i,t){let e=li(i.i,i.x,i.y),n=li(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function Hi(i,t,e,n){let s=li(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Ve(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function li(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function fr(i,t,e,n){let s=0;for(let r=t,a=e-n;r<e;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var ci=class{static triangulate(t,e,n=2){return Ks(t,e,n)}},ue=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];ki(t),Wi(n,t);let a=t.length;e.forEach(ki);for(let l=0;l<e.length;l++)s.push(a),a+=e[l].length,Wi(n,e[l]);let o=ci.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function ki(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function Wi(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}function ds(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(Xi(s))s.isRenderTargetTexture?(dt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(Xi(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function _t(i){let t={};for(let e=0;e<i.length;e++){let n=ds(i[e]);for(let s in n)t[s]=n[s]}return t}function Xi(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Me(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function en(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var jt=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},pn=class extends jt{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:jn,endingEnd:jn}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case ti:r=t,o=2*e-n;break;case ei:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case ti:a=t,l=2*n-e;break;case ei:a=1,l=n+s[1]-s[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,p=this._weightNext,f=(n-e)/(s-e),m=f*f,g=m*f,_=-d*g+2*d*m-d*f,x=(1+d)*g+(-1.5-2*d)*m+(-.5+d)*f+1,y=(-1-p)*g+(1.5+p)*m+.5*f,v=p*g-p*m;for(let M=0;M!==o;++M)r[M]=_*a[h+M]+x*a[c+M]+y*a[l+M]+v*a[u+M];return r}},mn=class extends jt{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(s-e),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},gn=class extends jt{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},_n=class extends jt{interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let f=(n-e)/(s-e),m=1-f;for(let g=0;g!==o;++g)r[g]=a[c+g]*m+a[l+g]*f;return r}let d=o*2,p=t-1;for(let f=0;f!==o;++f){let m=a[c+f],g=a[l+f],_=p*d+f*2,x=u[_],y=u[_+1],v=t*d+f*2,M=h[v],T=h[v+1],E=mr(n,e,x,M,s);r[f]=fs(E,m,y,T,g)}return r}};function fs(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function pr(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function mr(i,t,e,n,s){let r=(i-t)/(s-t);for(let a=0;a<8;a++){let o=fs(r,t,e,n,s)-i;if(Math.abs(o)<1e-10)break;let l=pr(r,t,e,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var wt=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Me(e,this.TimeBufferType),this.values=Me(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Me(t.times,Array),values:Me(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),en(t.settings)&&(n.settings={inTangents:Me(t.settings.inTangents,Array),outTangents:Me(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new gn(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new mn(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new pn(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new _n(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Ue:e=this.InterpolantFactoryMethodDiscrete;break;case an:e=this.InterpolantFactoryMethodLinear;break;case sn:e=this.InterpolantFactoryMethodSmooth;break;case Qn:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return dt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ue;case this.InterpolantFactoryMethodLinear:return an;case this.InterpolantFactoryMethodSmooth:return sn;case this.InterpolantFactoryMethodBezier:return Qn}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;en(this.settings)&&(qi(this.settings.inTangents,t),qi(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;en(this.settings)&&(Yi(this.settings.inTangents,t),Yi(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(it("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(it("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){it("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){it("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&Ls(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){it("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===sn,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(s)l=!0;else{let u=o*n,d=u-n,p=u+n;for(let f=0;f!==n;++f){let m=e[u+f];if(m!==e[d+f]||m!==e[p+f]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*n,d=a*n;for(let p=0;p!==n;++p)e[d+p]=e[u+p]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,en(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function qi(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function Yi(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}wt.prototype.ValueTypeName="";wt.prototype.TimeBufferType=Float32Array;wt.prototype.ValueBufferType=Float32Array;wt.prototype.DefaultInterpolation=an;var te=class extends wt{constructor(t,e,n){super(t,e,n)}};te.prototype.ValueTypeName="bool";te.prototype.ValueBufferType=Array;te.prototype.DefaultInterpolation=Ue;te.prototype.InterpolantFactoryMethodLinear=void 0;te.prototype.InterpolantFactoryMethodSmooth=void 0;var xn=class extends wt{constructor(t,e,n,s){super(t,e,n,s)}};xn.prototype.ValueTypeName="color";var vn=class extends wt{constructor(t,e,n,s){super(t,e,n,s)}};vn.prototype.ValueTypeName="number";var yn=class extends jt{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(s-e),c=t*o;for(let h=c+o;c!==h;c+=4)Ct.slerpFlat(r,0,a,c-o,a,c,l);return r}},Ge=class extends wt{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new yn(this.times,this.values,this.getValueSize(),t)}};Ge.prototype.ValueTypeName="quaternion";Ge.prototype.InterpolantFactoryMethodSmooth=void 0;var ee=class extends wt{constructor(t,e,n){super(t,e,n)}};ee.prototype.ValueTypeName="string";ee.prototype.ValueBufferType=Array;ee.prototype.DefaultInterpolation=Ue;ee.prototype.InterpolantFactoryMethodLinear=void 0;ee.prototype.InterpolantFactoryMethodSmooth=void 0;var Mn=class extends wt{constructor(t,e,n,s){super(t,e,n,s)}};Mn.prototype.ValueTypeName="vector";var Sn=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let p=c[u],f=c[u+1];if(p.global&&(p.lastIndex=0),p.test(h))return f}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},ps=new Sn,bn=class{constructor(t){this.manager=t!==void 0?t:ps,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};bn.DEFAULT_MATERIAL_NAME="__DEFAULT";var Si="\\[\\]\\.:\\/",gr=new RegExp("["+Si+"]","g"),bi="[^"+Si+"]",_r="[^"+Si.replace("\\.","")+"]",xr=/((?:WC+[\/:])*)/.source.replace("WC",bi),vr=/(WCOD+)?/.source.replace("WCOD",_r),yr=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",bi),Mr=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",bi),Sr=new RegExp("^"+xr+vr+yr+Mr+"$"),br=["material","materials","bones","map"],nn=["__proto__","constructor","prototype"],hi=class{constructor(t,e,n){let s=n||nt.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},nt=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(gr,"")}static parseTrackName(t){let e=Sr.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);br.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){dt("PropertyBinding: No target node found for track: "+this.path+".");return}if(nn.includes(n)||nn.includes(e.objectIndex)||nn.includes(s)||nn.includes(r)){it("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){it("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){it("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){it("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){it("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){it("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){it("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){it("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;it("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){it("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){it("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(a[r]===void 0){it("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};nt.Composite=hi;nt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};nt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};nt.prototype.GetterByBindingType=[nt.prototype._getValue_direct,nt.prototype._getValue_array,nt.prototype._getValue_arrayElement,nt.prototype._getValue_toArray];nt.prototype.SetterByBindingTypeAndVersioning=[[nt.prototype._setValue_direct,nt.prototype._setValue_direct_setNeedsUpdate,nt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[nt.prototype._setValue_array,nt.prototype._setValue_array_setNeedsUpdate,nt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[nt.prototype._setValue_arrayElement,nt.prototype._setValue_arrayElement_setNeedsUpdate,nt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[nt.prototype._setValue_fromArray,nt.prototype._setValue_fromArray_setNeedsUpdate,nt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var yl=new Float32Array(1);var ui=class{static{this.prototype.isMatrix2=!0}constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?dt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");var wr=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Tr=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Ar=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Er=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Rr=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Cr=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Ir=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,Pr=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Lr=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Dr=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Nr=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ur=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Fr=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Or=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Br=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,zr=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Vr=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Gr=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Hr=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,kr=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Wr=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Xr=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,qr=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Yr=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Zr=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Jr=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,$r=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Kr=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Qr=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,jr="gl_FragColor = linearToOutputTexel( gl_FragColor );",ta=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ea=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,na=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,ia=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,sa=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,ra=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,aa=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,oa=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,la=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ca=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,ha=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,ua=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,da=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,fa=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,pa=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,ma=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,ga=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,_a=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,xa=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,va=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,ya=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Ma=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,Sa=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,ba=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,wa=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Ta=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Aa=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ea=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ra=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ca=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Ia=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Pa=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,La=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Da=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Na=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ua=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Fa=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Oa=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Ba=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,za=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Va=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ga=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Ha=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,ka=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Wa=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Xa=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,qa=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Ya=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Za=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Ja=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,$a=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Ka=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Qa=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,ja=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,to=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,eo=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,no=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,io=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,so=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,ro=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,ao=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,oo=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,lo=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,co=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,ho=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,uo=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,fo=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,po=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,mo=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,go=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,_o=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,xo=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,vo=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,yo=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Mo=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,So=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,bo=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,wo=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,To=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ao=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Eo=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ro=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Co=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Io=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Po=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Lo=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Do=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,No=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Uo=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Fo=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Oo=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Bo=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,zo=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Vo=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Go=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ho=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,ko=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wo=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Xo=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,qo=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Yo=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zo=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Jo=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$o=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ko=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Qo=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,jo=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,tl=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,el=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,nl=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,il=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,k={alphahash_fragment:wr,alphahash_pars_fragment:Tr,alphamap_fragment:Ar,alphamap_pars_fragment:Er,alphatest_fragment:Rr,alphatest_pars_fragment:Cr,aomap_fragment:Ir,aomap_pars_fragment:Pr,batching_pars_vertex:Lr,batching_vertex:Dr,begin_vertex:Nr,beginnormal_vertex:Ur,bsdfs:Fr,iridescence_fragment:Or,bumpmap_pars_fragment:Br,clipping_planes_fragment:zr,clipping_planes_pars_fragment:Vr,clipping_planes_pars_vertex:Gr,clipping_planes_vertex:Hr,color_fragment:kr,color_pars_fragment:Wr,color_pars_vertex:Xr,color_vertex:qr,common:Yr,defaultnormal_vertex:Zr,displacementmap_pars_vertex:Jr,displacementmap_vertex:$r,emissivemap_fragment:Kr,emissivemap_pars_fragment:Qr,colorspace_fragment:jr,colorspace_pars_fragment:ta,envmap_fragment:ea,envmap_common_pars_fragment:na,envmap_pars_fragment:ia,envmap_pars_vertex:sa,envmap_physical_pars_fragment:ma,envmap_vertex:ra,fog_vertex:aa,fog_pars_vertex:oa,fog_fragment:la,fog_pars_fragment:ca,gradientmap_pars_fragment:ha,lightmap_pars_fragment:ua,lights_lambert_fragment:da,lights_lambert_pars_fragment:fa,lights_pars_begin:pa,lights_toon_fragment:ga,lights_toon_pars_fragment:_a,lights_phong_fragment:xa,lights_phong_pars_fragment:va,lights_physical_fragment:ya,lights_physical_pars_fragment:Ma,lights_fragment_begin:Sa,lights_fragment_maps:ba,lights_fragment_end:wa,lightprobes_pars_fragment:Ta,logdepthbuf_fragment:Aa,logdepthbuf_pars_fragment:Ea,logdepthbuf_pars_vertex:Ra,logdepthbuf_vertex:Ca,map_fragment:Ia,map_pars_fragment:Pa,map_particle_fragment:La,map_particle_pars_fragment:Da,metalnessmap_fragment:Na,metalnessmap_pars_fragment:Ua,morphinstance_vertex:Fa,morphcolor_vertex:Oa,morphnormal_vertex:Ba,morphtarget_pars_vertex:za,morphtarget_vertex:Va,normal_fragment_begin:Ga,normal_fragment_maps:Ha,normal_pars_fragment:ka,normal_pars_vertex:Wa,normal_vertex:Xa,normalmap_pars_fragment:qa,clearcoat_normal_fragment_begin:Ya,clearcoat_normal_fragment_maps:Za,clearcoat_pars_fragment:Ja,iridescence_pars_fragment:$a,opaque_fragment:Ka,packing:Qa,premultiplied_alpha_fragment:ja,project_vertex:to,dithering_fragment:eo,dithering_pars_fragment:no,roughnessmap_fragment:io,roughnessmap_pars_fragment:so,shadowmap_pars_fragment:ro,shadowmap_pars_vertex:ao,shadowmap_vertex:oo,shadowmask_pars_fragment:lo,skinbase_vertex:co,skinning_pars_vertex:ho,skinning_vertex:uo,skinnormal_vertex:fo,specularmap_fragment:po,specularmap_pars_fragment:mo,tonemapping_fragment:go,tonemapping_pars_fragment:_o,transmission_fragment:xo,transmission_pars_fragment:vo,uv_pars_fragment:yo,uv_pars_vertex:Mo,uv_vertex:So,worldpos_vertex:bo,background_vert:wo,background_frag:To,backgroundCube_vert:Ao,backgroundCube_frag:Eo,cube_vert:Ro,cube_frag:Co,depth_vert:Io,depth_frag:Po,distance_vert:Lo,distance_frag:Do,equirect_vert:No,equirect_frag:Uo,linedashed_vert:Fo,linedashed_frag:Oo,meshbasic_vert:Bo,meshbasic_frag:zo,meshlambert_vert:Vo,meshlambert_frag:Go,meshmatcap_vert:Ho,meshmatcap_frag:ko,meshnormal_vert:Wo,meshnormal_frag:Xo,meshphong_vert:qo,meshphong_frag:Yo,meshphysical_vert:Zo,meshphysical_frag:Jo,meshtoon_vert:$o,meshtoon_frag:Ko,points_vert:Qo,points_frag:jo,shadow_vert:tl,shadow_frag:el,sprite_vert:nl,sprite_frag:il};var L={common:{diffuse:{value:new ht(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new F},alphaMap:{value:null},alphaMapTransform:{value:new F},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new F}},envmap:{envMap:{value:null},envMapRotation:{value:new F},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new F}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new F}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new F},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new F},normalScale:{value:new ut(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new F},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new F}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new F}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new F}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ht(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new ht(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new F},alphaTest:{value:0},uvTransform:{value:new F}},sprite:{diffuse:{value:new ht(16777215)},opacity:{value:1},center:{value:new ut(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new F},alphaMap:{value:null},alphaMapTransform:{value:new F},alphaTest:{value:0}}},ms={basic:{uniforms:_t([L.common,L.specularmap,L.envmap,L.aomap,L.lightmap,L.fog]),vertexShader:k.meshbasic_vert,fragmentShader:k.meshbasic_frag},lambert:{uniforms:_t([L.common,L.specularmap,L.envmap,L.aomap,L.lightmap,L.emissivemap,L.bumpmap,L.normalmap,L.displacementmap,L.fog,L.lights,{emissive:{value:new ht(0)},envMapIntensity:{value:1}}]),vertexShader:k.meshlambert_vert,fragmentShader:k.meshlambert_frag},phong:{uniforms:_t([L.common,L.specularmap,L.envmap,L.aomap,L.lightmap,L.emissivemap,L.bumpmap,L.normalmap,L.displacementmap,L.fog,L.lights,{emissive:{value:new ht(0)},specular:{value:new ht(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:k.meshphong_vert,fragmentShader:k.meshphong_frag},standard:{uniforms:_t([L.common,L.envmap,L.aomap,L.lightmap,L.emissivemap,L.bumpmap,L.normalmap,L.displacementmap,L.roughnessmap,L.metalnessmap,L.fog,L.lights,{emissive:{value:new ht(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:k.meshphysical_vert,fragmentShader:k.meshphysical_frag},toon:{uniforms:_t([L.common,L.aomap,L.lightmap,L.emissivemap,L.bumpmap,L.normalmap,L.displacementmap,L.gradientmap,L.fog,L.lights,{emissive:{value:new ht(0)}}]),vertexShader:k.meshtoon_vert,fragmentShader:k.meshtoon_frag},matcap:{uniforms:_t([L.common,L.bumpmap,L.normalmap,L.displacementmap,L.fog,{matcap:{value:null}}]),vertexShader:k.meshmatcap_vert,fragmentShader:k.meshmatcap_frag},points:{uniforms:_t([L.points,L.fog]),vertexShader:k.points_vert,fragmentShader:k.points_frag},dashed:{uniforms:_t([L.common,L.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:k.linedashed_vert,fragmentShader:k.linedashed_frag},depth:{uniforms:_t([L.common,L.displacementmap]),vertexShader:k.depth_vert,fragmentShader:k.depth_frag},normal:{uniforms:_t([L.common,L.bumpmap,L.normalmap,L.displacementmap,{opacity:{value:1}}]),vertexShader:k.meshnormal_vert,fragmentShader:k.meshnormal_frag},sprite:{uniforms:_t([L.sprite,L.fog]),vertexShader:k.sprite_vert,fragmentShader:k.sprite_frag},background:{uniforms:{uvTransform:{value:new F},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:k.background_vert,fragmentShader:k.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new F}},vertexShader:k.backgroundCube_vert,fragmentShader:k.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:k.cube_vert,fragmentShader:k.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:k.equirect_vert,fragmentShader:k.equirect_frag},distance:{uniforms:_t([L.common,L.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:k.distance_vert,fragmentShader:k.distance_frag},shadow:{uniforms:_t([L.lights,L.fog,{color:{value:new ht(0)},opacity:{value:1}}]),vertexShader:k.shadow_vert,fragmentShader:k.shadow_frag}};ms.physical={uniforms:_t([ms.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new F},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new F},clearcoatNormalScale:{value:new ut(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new F},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new F},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new F},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new F},sheen:{value:0},sheenColor:{value:new ht(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new F},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new F},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new F},transmissionSamplerSize:{value:new ut},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new F},attenuationDistance:{value:0},attenuationColor:{value:new ht(0)},specularColor:{value:new ht(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new F},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new F},anisotropyVector:{value:new ut},anisotropyMap:{value:null},anisotropyMapTransform:{value:new F}}]),vertexShader:k.meshphysical_vert,fragmentShader:k.meshphysical_frag};var sl=new F;sl.set(-1,0,0,0,1,0,0,0,1);var Kp={[di]:"LINEAR_TONE_MAPPING",[fi]:"REINHARD_TONE_MAPPING",[pi]:"CINEON_TONE_MAPPING",[mi]:"ACES_FILMIC_TONE_MAPPING",[_i]:"AGX_TONE_MAPPING",[xi]:"NEUTRAL_TONE_MAPPING",[gi]:"CUSTOM_TONE_MAPPING"};var Qp=new Float32Array(16),jp=new Float32Array(9),t0=new Float32Array(4);var e0={[di]:"Linear",[fi]:"Reinhard",[pi]:"Cineon",[mi]:"ACESFilmic",[_i]:"AgX",[xi]:"Neutral",[gi]:"Custom"};var n0={[Zi]:"SHADOWMAP_TYPE_PCF",[Ji]:"SHADOWMAP_TYPE_VSM"};var i0={[ji]:"ENVMAP_MODE_REFRACTION"};var s0={[$i]:"ENVMAP_BLENDING_MULTIPLY",[Ki]:"ENVMAP_BLENDING_MIX",[Qi]:"ENVMAP_BLENDING_ADD"};var rl=new F;rl.set(-1,0,0,0,1,0,0,0,1);var r0=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);var{PI:st,sin:Q,cos:J,abs:ne,min:X,max:Y,sqrt:Tn,atan2:Ti,floor:o0,ceil:l0,sign:c0,hypot:lt,pow:zt,exp:h0,round:u0}=Math,xt=st*2,He=(i,t=0,e=1)=>i<t?t:i>e?e:i,K=(i,t,e)=>i+(t-i)*e;var gs=new Map;function Ai(i){let t=gs.get(i);return t||(t=new ht(i),gs.set(i,t)),t}var _s=120,al=10,ol=5,ll=11,d0=_s/2-al-ol,f0=(ll-1)/2*_s;var Tt=I,_0=new gt,x0=new Ct,v0=new Kt,Te=class{constructor(){this.p=[],this.n=[],this.c=[],this.a=[],this.st=[new gt],this.nm=new F,this.col=Ai("#ffffff"),this.paint=0,this.em=0,this.ro=.6,this.me=0,this.flip=!1,this.limb=0}get M(){return this.st[this.st.length-1]}push(t=0,e=0,n=0,s=0,r=0,a=0,o=1,l=o,c=o){let h=new gt().compose(new Tt(t,e,n),new Ct().setFromEuler(new Kt(s,r,a,"YXZ")),new Tt(o,l,c));return this.pushM(h)}pushM(t){return this.st.push(this.M.clone().multiply(t)),this._upd(),this}pop(){return this.st.pop(),this._upd(),this}_upd(){this.nm.getNormalMatrix(this.M),this.flip=this.M.determinant()<0}set(t,e=0,n=.6,s=0,r=0){return this.col=Ai(t),this.em=e,this.ro=n,this.me=s,this.paint=r,this}vtx(t,e,n,s,r,a,o){let l=this.M.elements,c=this.nm.elements;this.p.push(l[0]*t+l[4]*e+l[8]*n+l[12],l[1]*t+l[5]*e+l[9]*n+l[13],l[2]*t+l[6]*e+l[10]*n+l[14]);let h=c[0]*s+c[3]*r+c[6]*a,u=c[1]*s+c[4]*r+c[7]*a,d=c[2]*s+c[5]*r+c[8]*a,p=lt(h,u,d)||1;this.n.push(h/p,u/p,d/p),this.l&&this.l.push(this.limb),this.t&&this.t.push(this.tu??-1,this.tv??-1);let f=o||this.col;this.c.push(f.r,f.g,f.b),this.a.push(this.paint,this.em,this.ro,this.me)}tri(t,e,n,s,r,a,o,l,c){if(!s){let h=e[0]-t[0],u=e[1]-t[1],d=e[2]-t[2],p=n[0]-t[0],f=n[1]-t[1],m=n[2]-t[2];s=r=a=[u*m-d*f,d*p-h*m,h*f-u*p]}if(this.flip){let h=e;e=n,n=h,h=r,r=a,a=h,h=l,l=c,c=h}return this.vtx(t[0],t[1],t[2],s[0],s[1],s[2],o),this.vtx(e[0],e[1],e[2],r[0],r[1],r[2],l||o),this.vtx(n[0],n[1],n[2],a[0],a[1],a[2],c||o),this}quad(t,e,n,s){return this.tri(t,e,n),this.tri(t,n,s),this}dquad(t,e,n,s){return this.quad(t,e,n,s),this.quad(s,n,e,t),this}box(t,e,n,s=0,r=0,a=0,o={}){let l=t/2,c=n/2,h=(o.tx??1)*l,u=(o.tz??1)*c,d=o.sx||0,p=o.sz||0,f=[[s-l,r,a-c],[s+l,r,a-c],[s+l,r,a+c],[s-l,r,a+c],[s-h+d,r+e,a-u+p],[s+h+d,r+e,a-u+p],[s+h+d,r+e,a+u+p],[s-h+d,r+e,a+u+p]];return this.quad(f[4],f[7],f[6],f[5]),o.nob||this.quad(f[0],f[1],f[2],f[3]),this.quad(f[3],f[2],f[6],f[7]),this.quad(f[1],f[0],f[4],f[5]),this.quad(f[2],f[1],f[5],f[6]),this.quad(f[0],f[3],f[7],f[4]),this}cbox(t,e,n,s=0,r=0,a=0){return this.box(t,e,n,s,r-e/2,a)}cyl(t,e,n,s=10,r=0,a=0,o=0,l={}){let c=l.a0||0,h=l.arc||xt,u=!l.flat;for(let d=0;d<s;d++){let p=c+h*d/s,f=c+h*(d+1)/s,m=J(p),g=Q(p),_=J(f),x=Q(f),y=(t-e)/n,v=[r+m*t,a,o+g*t],M=[r+_*t,a,o+x*t],T=[r+_*e,a+n,o+x*e],E=[r+m*e,a+n,o+g*e];if(u){let C=[m,y,g],A=[_,y,x];t>1e-4&&this.tri(v,T,M,C,A,A),e>1e-4&&this.tri(v,E,T,C,C,A)}else this.tri(v,T,M),this.tri(v,E,T);l.open||(e>1e-4&&this.tri([r,a+n,o],T,E),t>1e-4&&this.tri([r,a,o],v,M))}return this}cylX(t,e,n,s,r,a,o){return this.push(s,r,a,0,0,st/2),this.cyl(t,o?.r1??t,e,n,0,-e/2,0,o),this.pop()}cylZ(t,e,n,s,r,a,o){return this.push(s,r,a,st/2,0,0),this.cyl(t,o?.r1??t,e,n,0,-e/2,0,o),this.pop()}ring(t,e,n=24,s=6,r=0,a=0,o=0,l={}){let c=l.arc||xt,h=l.a0||0,u=l.sz||1,d=(p,f)=>{let m=h+c*p/n,g=xt*f/s,_=t+e*J(g);return[[r+J(m)*_,a+Q(m)*_,o+e*u*Q(g)],[J(m)*J(g),Q(m)*J(g),Q(g)]]};for(let p=0;p<n;p++)for(let f=0;f<s;f++){let m=d(p,f),g=d(p+1,f),_=d(p+1,f+1),x=d(p,f+1);this.tri(m[0],g[0],_[0],m[1],g[1],_[1]),this.tri(m[0],_[0],x[0],m[1],_[1],x[1])}return this}sphere(t,e=0,n=0,s=0,r=10,a=7,o={}){let l=o.sx||1,c=o.sy||1,h=o.sz||1,u=o.t0||0,d=o.t1??st,p=(f,m)=>{let g=xt*f/r,_=K(u,d,m/a),x=Q(_),y=[x*J(g),J(_),x*Q(g)];return[[e+y[0]*t*l,n+y[1]*t*c,s+y[2]*t*h],[y[0]/l,y[1]/c,y[2]/h]]};for(let f=0;f<a;f++)for(let m=0;m<r;m++){let g=p(m,f),_=p(m+1,f),x=p(m+1,f+1),y=p(m,f+1);(f>0||u>0)&&this.tri(g[0],_[0],x[0],g[1],_[1],x[1]),(f<a-1||d<st)&&this.tri(g[0],x[0],y[0],g[1],x[1],y[1])}return this}tube(t,e,n=6,s={}){let r=typeof e=="function"?e:()=>e,a=t.length,o=[],l=new Tt(0,1,0);for(let c=0;c<a;c++){let h=t[Math.max(0,c-1)],u=t[Math.min(a-1,c+1)],d=new Tt(u[0]-h[0],u[1]-h[1],u[2]-h[2]).normalize();Math.abs(l.dot(d))>.95&&(l=Math.abs(d.y)>.9?new Tt(1,0,0):new Tt(0,1,0));let p=new Tt().crossVectors(d,l).normalize();l=new Tt().crossVectors(p,d).normalize();let f=r(c/(a-1)),m=[];for(let g=0;g<=n;g++){let _=xt*g/n,x=J(_),y=Q(_),v=p.x*x+l.x*y,M=p.y*x+l.y*y,T=p.z*x+l.z*y;m.push([[t[c][0]+v*f,t[c][1]+M*f,t[c][2]+T*f],[v,M,T]])}o.push(m)}for(let c=0;c<a-1;c++)for(let h=0;h<n;h++){let u=o[c][h],d=o[c][h+1],p=o[c+1][h+1],f=o[c+1][h];s.flat?(this.tri(u[0],p[0],d[0]),this.tri(u[0],f[0],p[0])):(this.tri(u[0],p[0],d[0],u[1],p[1],d[1]),this.tri(u[0],f[0],p[0],u[1],f[1],p[1]))}return this}beam(t,e,n,s=n){let r=new Tt(...t),a=new Tt(...e),o=a.clone().sub(r),l=o.length(),c=new gt().lookAt(new Tt,o,Math.abs(o.y)/l>.99?new Tt(1,0,0):new Tt(0,1,0));return c.setPosition(r.add(a).multiplyScalar(.5)),this.pushM(c),this.box(n,s,l,0,-s/2,0),this.pop()}extrude(t,e,n,s={}){let r=t.length,a=ue.triangulateShape(t.map(o=>new ut(o[0],o[1])),[]);for(let o of a){let[l,c,h]=o.map(u=>t[u]);s.noFront||this.tri([l[0],l[1],n],[c[0],c[1],n],[h[0],h[1],n]),s.noBack||this.tri([l[0],l[1],e],[h[0],h[1],e],[c[0],c[1],e])}for(let o=0;o<r;o++){let l=t[o],c=t[(o+1)%r];this.quad([l[0],l[1],e],[c[0],c[1],e],[c[0],c[1],n],[l[0],l[1],n])}return this}blade(t,e,n,s,r="#c98b2e",a={}){let o=a.base??.55,l=a.wide??.32,c=this.col,h=this.em,u=this.ro,d=this.me,p=(f,m,g,_)=>{let x=t*(1+(f-1)*.5),y=e/2*f,v=[[-y*o,0,-.03*t*f],[-y,0,t*l],[0,0,x],[y,0,t*l],[y*o,0,-.03*t*f]].map(T=>[T[0],m,T[2]]),M=[[0,m+g*.75,0],[0,m+g,t*l],[0,m,x]];if(this.tri(v[0],v[1],M[0]),this.tri(v[1],M[1],M[0]),this.tri(v[1],v[2],M[1]),this.tri(v[4],M[0],v[3]),this.tri(v[3],M[0],M[1]),this.tri(v[3],M[1],v[2]),this.tri(v[0],M[0],v[4]),_){let T=[0,m-g*_,t*l];for(let E=0;E<5;E++)this.tri(v[(E+1)%5],v[E],T)}};return r&&(this.set(r,a.eem||0,.35,.8),p(1.13,0,n*.55,.5)),this.set(s,a.em||0,a.ro??.32,a.me??.15),p(1,n*.28,n,0),a.two&&(this.push(0,0,0,0,0,0,1,-1,1),this.set(s,0,a.ro??.32,.15),p(1,n*.28,n,0),this.pop()),a.glow&&(this.set(a.glow,2.4),this.box(e*.07,n*.2,t*.42,0,n*1.12,t*.42,{tz:.9})),this.col=c,this.em=h,this.ro=u,this.me=d,this}count(){return this.p.length/3}build(){let t=new Oe;t.setAttribute("position",new ce(this.p,3));let e=this.p.length/3,n=new Int8Array(e*4),s=new Uint8Array(e*4),r=new Uint8Array(e*4),a=o=>o<0?0:o>255?255:Math.round(o);for(let o=0;o<e;o++){for(let l=0;l<3;l++)n[o*4+l]=Math.round(this.n[o*3+l]*127),s[o*4+l]=a(Math.sqrt(this.c[o*3+l])*255);s[o*4+3]=this.l&&this.l[o]||0,r[o*4]=a(this.a[o*4]*255),r[o*4+1]=a(this.a[o*4+1]/8*255),r[o*4+2]=a(this.a[o*4+2]*255),r[o*4+3]=a((this.a[o*4+3]+1)*127.5)}return t.setAttribute("normal",new bt(n,4,!0)),t.setAttribute("aC",new bt(s,4,!0)),t.setAttribute("aP",new bt(r,4,!0)),this.t&&t.setAttribute("aT",new ce(this.t,2)),t.computeBoundingSphere(),this.p=this.n=this.c=this.a=null,t}};var w={body:["#ffffff",0,.22,.25,1],roof:["#ffffff",0,.22,.25,1],glass:["#05070b",0,.04,.15],dark:["#07080b",0,.5,.1],gloss:["#08090c",0,.12,.1],plastic:["#14161a",0,.72,0],mesh:["#050608",0,.75,.2],chrome:["#c3c9d2",0,.13,.95],satin:["#8d949f",0,.32,.9],steel:["#5b616b",0,.4,.8],carbon:["#0d0f13",0,.25,.35],lamp:["#141a22",0,.05,.45],lens:["#8f9aa8",0,.08,.7],led:["#f2f7ff",6,.3,0],bulb:["#fff4dc",5,.3,0],drl:["#eaf3ff",3.2,.3,0],red:["#ff1226",3.6,.3,-1],redg:["#5a0610",.35,.08,.1],redl:["#b80f1c",.9,.1,.1],amber:["#ff8a14",1.1,.2,0],white:["#dfe3e8",0,.25,.1],gap:["#030304",0,.9,0],tyre:["#0b0c0e",0,.92,0],rubber:["#0a0b0d",0,.8,0],disc:["#8b9099",0,.34,.85],caliper:["#c4161c",0,.3,.2],gold:["#caa24a",0,.22,.9],wood:["#3a1d10",0,.3,.1]};function rt(i){if(typeof i=="number")return()=>i;let t=i.length,e=[],n=[],s=[];for(let r=0;r<t-1;r+=1)e.push((i[r+1][1]-i[r][1])/(i[r+1][0]-i[r][0]||1e-6));for(let r=0;r<t;r+=1){let a=e[r-1],o=e[r];if(a===void 0||o===void 0)n[r]=s[r]=a??o??0;else if(i[r][2])n[r]=a,s[r]=o;else if(a*o<=0)n[r]=s[r]=0;else{let l=i[r][0]-i[r-1][0],c=i[r+1][0]-i[r][0],h=2*c+l,u=c+2*l;n[r]=s[r]=(h+u)/(h/a+u/o)}}return r=>{if(r<=i[0][0])return i[0][1];if(r>=i[t-1][0])return i[t-1][1];let a=0;for(;r>i[a+1][0];)a+=1;let o=i[a+1][0]-i[a][0],l=(r-i[a][0])/o,c=l*l,h=c*l;return(2*h-3*c+1)*i[a][1]+(h-2*c+l)*o*s[a]+(3*c-2*h)*i[a+1][1]+(h-c)*o*n[a+1]}}var cl=(i,t,e)=>{let n=He(.5+.5*(t-i)/e);return K(t,i,n)-e*n*(1-n)},ie=(i,t,e)=>Array.from({length:e+1},(n,s)=>i+(t-i)*s/e),j=(i,t)=>{for(let e of[1,-1])i.push(0,0,0,0,0,0,e,1,1),t(e),i.pop()};function Ei(i,t,e){let n=[0];for(let o=1;o<i.length;o+=1){let l=i[o-1],c=i[o],h=i[X(i.length-1,o+1)],u=Ti(c[1]-l[1],c[0]-l[0]),d=Ti(h[1]-c[1],h[0]-c[0]),p=ne(d-u);p>st&&(p=xt-p),n.push(n[o-1]+lt(c[0]-l[0],c[1]-l[1])+(o<i.length-1?p*e:0))}let s=n[n.length-1],r=[],a=0;for(let o=0;o<=t;o+=1){let l=s*o/t;for(;a<n.length-2&&n[a+1]<l;)a+=1;r.push(a+He((l-n[a])/(n[a+1]-n[a]||1)))}return r}var An={side:{q:i=>[i[2],i[1]],d:[1,0,0]},front:{q:i=>[i[0],i[1]],d:[0,0,-1]},rear:{q:i=>[i[0],i[1]],d:[0,0,1]},top:{q:i=>[i[0],i[2]],d:[0,1,0]}},Ri=i=>{let t=0;for(let e=0;e<i.length;e+=1){let[n,s]=i[e],[r,a]=i[(e+1)%i.length];t+=n*a-r*s}return t/2},vs=i=>Ri(i)<0?[...i].reverse():i;function vt(i,t=.02,e=4){let n=[];return i.forEach((s,r)=>{let a=i[(r+i.length-1)%i.length],o=i[(r+1)%i.length],l=s[2]??(Array.isArray(t)?t[r]:t);if(!l){n.push([s[0],s[1]]);return}let c=lt(a[0]-s[0],a[1]-s[1]),h=lt(o[0]-s[0],o[1]-s[1]),u=X(l,c*.49,h*.49),d=[s[0]+(a[0]-s[0])/c*u,s[1]+(a[1]-s[1])/c*u],p=[s[0]+(o[0]-s[0])/h*u,s[1]+(o[1]-s[1])/h*u];for(let f=0;f<=e;f+=1){let m=f/e,g=1-m;n.push([g*g*d[0]+2*g*m*s[0]+m*m*p[0],g*g*d[1]+2*g*m*s[1]+m*m*p[1]])}}),n}var $=(i,t,e,n=24,s=e,r=0)=>ie(0,n-1,n-1).map(a=>{let o=a/n*xt,l=J(o)*e,c=Q(o)*s;return[i+l*J(r)-c*Q(r),t+l*Q(r)+c*J(r)]});function ke(i,t=6,e=!1){let n=i.length,s=a=>e?i[(a+n)%n]:i[He(a,0,n-1)],r=[];for(let a=0;a<(e?n:n-1);a+=1)for(let o=0;o<t;o+=1){let[l,c,h,u]=[s(a-1),s(a),s(a+1),s(a+2)],d=o/t;r.push([0,1].map(p=>.5*(2*c[p]+(h[p]-l[p])*d+(2*l[p]-5*c[p]+4*h[p]-u[p])*d*d+(3*c[p]-l[p]-3*h[p]+u[p])*d*d*d)))}return e||r.push(i[n-1].slice(0,2)),r}var xs=i=>{for(let t=0;t<i.length;t+=1){let e=i[t],n=i[(t+1)%i.length],s=i[(t+2)%i.length];if((n[0]-e[0])*(s[1]-n[1])-(n[1]-e[1])*(s[0]-n[0])<-1e-9)return!1}return!0};function hl(i){if(i=vs(i).filter((e,n,s)=>{let r=s[(n+1)%s.length];return lt(e[0]-r[0],e[1]-r[1])>1e-5}),xs(i))return[i];let t=ue.triangulateShape(i.map(e=>new ut(e[0],e[1])),[]).map(e=>Ri(e.map(n=>i[n]))<0?[e[0],e[2],e[1]]:e);for(let e=!0;e;){e=!1;for(let n=0;n<t.length&&!e;n+=1)for(let s=n+1;s<t.length&&!e;s+=1){let r=t[n],a=t[s];for(let o=0;o<r.length;o+=1){let l=r[o],c=r[(o+1)%r.length],h=a.findIndex((d,p)=>d===c&&a[(p+1)%a.length]===l);if(h<0)continue;let u=[...ie(0,r.length-1,r.length-1).map(d=>r[(o+1+d)%r.length]),...ie(0,a.length-3,Y(1,a.length-3)).slice(0,a.length-2).map(d=>a[(h+2+d)%a.length])];new Set(u).size===u.length&&xs(u.map(d=>i[d]))&&(t[n]=u,t.splice(s,1),e=!0);break}}}return t.map(e=>e.map(n=>i[n]))}var Ut=(i,t,e=3)=>Y(e,Math.round(i*t));function Ci(i,t){if(t>=1)return i;let{cyl:e,sphere:n,ring:s,tube:r}=i,a=Tn(t);return i.cyl=(o,l,c,h,...u)=>e.call(i,o,l,c,Ut(h||10,a,X(h||10,6)),...u),i.sphere=(o,l,c,h,u=10,d=7,p)=>n.call(i,o,l,c,h,Ut(u,a,5),Ut(d,a,4),p),i.ring=(o,l,c=24,h=6,...u)=>s.call(i,o,l,Ut(c,a,8),3,...u),i.tube=(o,l,c=6,h)=>r.call(i,o,l,3,h),i}var ul={A:[[[0,0],[2.2,6],[4.4,0]],[[.8,2.1],[3.6,2.1]]],B:[[[0,0],[0,6],[3,6],[3.8,5.2],[3.8,3.8],[3,3.1],[0,3.1]],[[3,3.1],[4,2.3],[4,.8],[3.2,0],[0,0]]],C:[[[4,5],[3,6],[1,6],[0,5],[0,1],[1,0],[3,0],[4,1]]],D:[[[0,0],[0,6],[2.8,6],[4,4.8],[4,1.2],[2.8,0],[0,0]]],E:[[[3.8,6],[0,6],[0,0],[3.8,0]],[[0,3],[3.2,3]]],F:[[[3.8,6],[0,6],[0,0]],[[0,3],[3.2,3]]],G:[[[4,5],[3,6],[1,6],[0,5],[0,1],[1,0],[3,0],[4,1],[4,2.7],[2.4,2.7]]],H:[[[0,0],[0,6]],[[4,0],[4,6]],[[0,3],[4,3]]],I:[[[.4,0],[.4,6]]],K:[[[0,0],[0,6]],[[4,6],[0,2.6]],[[1.4,3.8],[4.2,0]]],L:[[[0,6],[0,0],[3.6,0]]],M:[[[0,0],[0,6],[2.4,1.6],[4.8,6],[4.8,0]]],N:[[[0,0],[0,6],[4,0],[4,6]]],O:[[[1,0],[0,1],[0,5],[1,6],[3.2,6],[4.2,5],[4.2,1],[3.2,0],[1,0]]],P:[[[0,0],[0,6],[3,6],[4,5.1],[4,3.6],[3,2.7],[0,2.7]]],R:[[[0,0],[0,6],[3,6],[4,5.1],[4,3.6],[3,2.7],[0,2.7]],[[2.2,2.7],[4.1,0]]],S:[[[4,5.1],[3,6],[1,6],[0,5.1],[0,3.8],[1,3.1],[3,2.9],[4,2.2],[4,.9],[3,0],[1,0],[0,.9]]],T:[[[0,6],[4.2,6]],[[2.1,6],[2.1,0]]],U:[[[0,6],[0,1],[1,0],[3,0],[4,1],[4,6]]],V:[[[0,6],[2.2,0],[4.4,6]]],Y:[[[0,6],[2.1,3],[4.2,6]],[[2.1,3],[2.1,0]]],Z:[[[0,6],[4,6],[0,0],[4,0]]],X:[[[0,0],[4,6]],[[0,6],[4,0]]],\u0417:[[[0,5.2],[1,6],[3,6],[4,5.1],[4,3.9],[3,3.1],[1.6,3.1]],[[3,3.1],[4,2.2],[4,.9],[3,0],[1,0],[0,.8]]],5:[[[3.8,6],[.4,6],[.1,3.4],[2.8,3.6],[3.9,2.7],[3.9,1],[2.8,0],[0,.3]]],1:[[[.2,4.8],[1.6,6],[1.6,0]]],6:[[[3.6,6],[1,5],[0,2.8],[0,1],[1,0],[3,0],[4,1],[4,2.4],[3,3.4],[.3,3]]],3:[[[0,6],[3.8,6],[1.8,3.6],[3,3.6],[4,2.6],[4,1],[3,0],[0,.3]]]},dl=new Set(["red","redl","drl","led","amber"]),En=class{constructor(t,e=1){this.D=t,this.q=e,this.t=[],this.g=Ci(new Te,e),this.g.push(0,0,-t.L/2),this.lines=[],this.words=[],this.solo=[],this.grids={}}shell(){let{D:t,q:e}=this,n=t.Lb||t.L,s=rt(t.bot),r=rt(t.sh),a=rt(t.top),o=rt(t.w),l=rt(t.nose),c=rt(t.tail),h=rt(t.lk??2.2),u=t.vk||[0,.1,.32,.58,.8,.92,1],d=t.sec.map(([S,b])=>[S,rt(u.map((D,U)=>[D,b[U],(t.hard||[]).includes(U)?1:0]))]),p=(S,b)=>{let D=0;for(;D<d.length-1&&S>d[D+1][0];)D+=1;if(S<=d[0][0]||D===d.length-1)return d[S<=d[0][0]?0:D][1](b);let U=(S-d[D][0])/(d[D+1][0]-d[D][0]),z=U*U*(3-2*U);return K(d[D][1](b),d[D+1][1](b),z)},[f,m,g]=t.front,[_,x,y]=t.back,v=(S,b,D)=>{let U=D?_:f,z=rt(D?x:m)(b),W=D?y:g,B=(D?c:l)(b),G=Pt=>D?n-Pt:Pt,V=Pt=>o(G(Pt))-p(G(Pt),b),Z=Q(S),tt=J(S),et=1e6;if(Z>.001){et=V(U)/Z;for(let Pt=0;Pt<6;Pt+=1)et=K(et,V(Y(B,U-et*tt))/Z,.7)}let ot=z*(Z/V(U))**2,Ot=tt,It=B-U,Ee=ot>1e-7?(-Ot+Tn(Ot*Ot-4*ot*It))/(2*ot):tt>1e-4?-It/Ot:1e6,se=zt(zt(et,-W)+zt(Ee,-W),-1/W),qt=He((S-1.1)/(st/2-1.1)),Ht=K(se,et,qt*qt*(3-2*qt));return[Ht*Z,G(U-Ht*tt)]},M=ie(0,st/2,200),T=Ut(t.nf||18,e,5),E=S=>{let b=M.map(D=>v(D,.5,S));return Ei(b,T,.3).map(D=>{let U=Math.floor(D);return K(M[U],M[X(200,U+1)],D-U)})},C=[];for(let S=0;S<u.length-1;S+=1){let b=Y(e<.5?1:2,Math.ceil((u[S+1]-u[S])/(.055/e)));for(let D=0;D<b;D+=1)C.push(K(u[S],u[S+1],D/b))}C.push(1);let A=new Set((t.hard||[]).map(S=>C.findIndex(b=>ne(b-u[S])<1e-9))),N=[];for(let S of E(!1))N.push(b=>v(S,b,!1));let P=Ut(t.ns||46,e,9);for(let S=1;S<P;S+=1){let b=K(f,n-_,S/P);N.push(D=>[o(b)-p(b,D),b])}for(let S of E(!0).reverse())N.push(b=>v(S,b,!0));let R=Ut(t.nu||10,e,3),O=N.map(S=>{let b=C.map(G=>{let[V,Z]=S(G);return[V,K(s(Z),r(Z),G),Z]}),[D,U,z]=b[b.length-1],W=a(z),B=h(z);for(let G=1;G<=R;G+=1){let V=G===R?0:J(G/R*st/2),Z=D*V;b.push([Z,W+(U-W)*zt(V,B)+(t.lid?t.lid(Z,z,D):0),z])}return b});this.net(O,"k",A),this.at={bot:s,sh:r,top:a,w:o,ins:p}}cabin(t=this.D.cab,e="c"){let{D:n,q:s}=this,r=rt(t.top),a=rt(t.w),o=t.belt?rt(t.belt):this.at.sh,l=rt(t.tum),c=t.peak,h=rt(t.crown??.05),u=t.curv??.1,d=rt(t.r??.08),p=t.bf??.25,f=t.br??.2,m=t.sq??2,g=P=>r(X(P,c)),_=P=>r(Y(P,c)),x=(P,R)=>{let O=a(R),S=zt(P/O,m),b=X(g(R-p*S),_(R+f*S))-h(R)*S,D=l(R),U=Y(0,O-P),z=u>1e-4?(-D+Tn(D*D+4*u*U))/(2*u):U/D;return cl(b,o(R)+z,d(R))},y=t.top[0][0],v=t.top[t.top.length-1][0],M=ie(0,400,400).map(P=>{let R=K(y,v,P/400);return[R,r(R)]}),E=Ei(M,Ut(t.ns||54,s,12),.35).map(P=>{let R=Math.floor(P);return K(M[R][0],M[X(400,R+1)][0],P-R)}).map(P=>{let R=a(P),O=ie(0,1,160).map(b=>{let D=R*(1-b*b*(3-2*b)*.5-b*.5);return[D,x(D,P)]}),S=[[R+(t.lap??.02),o(P)-.07,P]];for(let b of Ei(O,Ut(t.nt||26,s,6),.12)){let D=Math.floor(b),U=X(160,D+1);S.push([K(O[D][0],O[U][0],b-D),K(O[D][1],O[U][1],b-D),P])}return S[S.length-1][0]=0,S}),C=this.t.length;this.net(E,e,new Set),this.roofY=(P,R)=>x(P,R);let A=n.Lb||n.L,N=P=>P.p.every(R=>R[1]<o(R[2])+.004&&(R[2]>A-n.back[0]*.8||R[2]<n.front[0]*.5));this.t=this.t.filter((P,R)=>R<C||!N(P))}net(t,e,n){let s=t.length,r=t[0].length,a=[],o=(u,d,p)=>{let f=[d[0]-u[0],d[1]-u[1],d[2]-u[2]],m=[p[0]-u[0],p[1]-u[1],p[2]-u[2]];return[f[1]*m[2]-f[2]*m[1],f[2]*m[0]-f[0]*m[2],f[0]*m[1]-f[1]*m[0]]};for(let u=0;u<s-1;u+=1){a.push([]);for(let d=0;d<r-1;d+=1){let p=t[u][d],f=t[u+1][d],m=t[u+1][d+1],g=t[u][d+1],_=o(p,m,f),x=o(p,g,m);a[u].push([_[0]+x[0],_[1]+x[1],_[2]+x[2]])}}let l=(u,d,p)=>{let f=[0,0,0];for(let g of[u-1,u])for(let _ of[d-1,d]){if(g<0||_<0||g>=s-1||_>=r-1||p&&p>0!=(_===d))continue;let x=a[g][_];f[0]+=x[0],f[1]+=x[1],f[2]+=x[2]}t[u][d][0]<1e-6&&(f[0]=0);let m=lt(...f);return m>1e-12?f.map(g=>g/m):[0,1,0]},c=t.map((u,d)=>u.map((p,f)=>n.has(f)?[l(d,f,-1),l(d,f,1)]:[l(d,f,0)])),h=(u,d,p,f,m,g)=>{let _=o(u,d,p);lt(..._)<1e-9||this.t.push({p:[u,d,p],n:[f,m,g],m:"body",k:e})};for(let u=0;u<s-1;u+=1)for(let d=0;d<r-1;d+=1){let p=t[u][d],f=t[u+1][d],m=t[u+1][d+1],g=t[u][d+1],_=y=>c[y][d][c[y][d].length-1],x=y=>c[y][d+1][0];h(p,m,f,_(u),x(u+1),_(u+1)),h(p,g,m,_(u),x(u),x(u+1))}}grid(t,e){if(!e&&this.grids[t])return this.grids[t];let{q:n,d:s}=An[t],r=new Map,a=.09,o=[];for(let l of this.t){if(l.n[0][0]*s[0]+l.n[0][1]*s[1]+l.n[0][2]*s[2]+l.n[1][0]*s[0]+l.n[1][1]*s[1]+l.n[1][2]*s[2]<.02)continue;let h=l.p.map(n),u=o.push([l,h])-1,d=h.map(f=>f[0]),p=h.map(f=>f[1]);for(let f=Math.floor(X(...d)/a);f<=Y(...d)/a;f+=1)for(let m=Math.floor(X(...p)/a);m<=Y(...p)/a;m+=1){let g=f*4096+m,_=r.get(g);_||r.set(g,_=[]),_.push(u)}}return this.grids[t]={cells:r,all:o,S:a}}hit(t,e,n,s){let{cells:r,all:a,S:o}=this.grid(t),{d:l}=An[t],c=null,h=-1e9;for(let u of r.get(Math.floor(e/o)*4096+Math.floor(n/o))||[]){let[d,p]=a[u];if(s&&d.k!==s)continue;let[f,m,g]=p,_=(m[1]-g[1])*(f[0]-g[0])+(g[0]-m[0])*(f[1]-g[1]);if(ne(_)<1e-12)continue;let x=((m[1]-g[1])*(e-g[0])+(g[0]-m[0])*(n-g[1]))/_,y=((g[1]-f[1])*(e-g[0])+(f[0]-g[0])*(n-g[1]))/_,v=1-x-y;if(x<-.002||y<-.002||v<-.002)continue;let M=[0,1,2].map(E=>d.p[0][E]*x+d.p[1][E]*y+d.p[2][E]*v),T=M[0]*l[0]+M[1]*l[1]+M[2]*l[2];if(T>h){h=T;let E=[0,1,2].map(A=>d.n[0][A]*x+d.n[1][A]*y+d.n[2][A]*v),C=lt(...E)||1;c={p:M,n:E.map(A=>A/C)}}}return c}paint(t,e,n,s={}){let r=s.r===void 0&&!e.some(x=>x[2])?e:vt(e,e.map(x=>t!=="side"&&x[0]<1e-6?0:s.r??0));r=vs(r);let{q:a,d:o}=An[t],l=this.D.L,c=s.s||(t==="front"?[0,l*.45]:t==="rear"?[l*.55,l]:[-1,l+1]),h=hl(r),u=s.min??.08,d=r.map(x=>x[0]),p=r.map(x=>x[1]),f=[X(...d),X(...p),Y(...d),Y(...p)],m=[],g=[],_=null;s.in&&(_=this.border(t,r,s));for(let x of this.t){if(((x.n[0][0]+x.n[1][0]+x.n[2][0])*o[0]+(x.n[0][1]+x.n[1][1]+x.n[2][1])*o[1]+(x.n[0][2]+x.n[1][2]+x.n[2][2])*o[2])/3<u||s.on&&x.k!==s.on||s.of&&!s.of.includes(x.m)||Y(x.p[0][2],x.p[1][2],x.p[2][2])<=c[0]||X(x.p[0][2],x.p[1][2],x.p[2][2])>=c[1]){m.push(x);continue}let v=x.p.map(a);if(Y(v[0][0],v[1][0],v[2][0])<=f[0]||X(v[0][0],v[1][0],v[2][0])>=f[2]||Y(v[0][1],v[1][1],v[2][1])<=f[1]||X(v[0][1],v[1][1],v[2][1])>=f[3]){m.push(x);continue}let M=[x.p.map((E,C)=>({p:E,n:x.n[C],q:v[C]}))],T=!1;for(let E of h){let C=[];for(let A of M){let N=A,P=[];for(let R=0;R<E.length+2&&N.length;R+=1){let O=E[R%E.length],S=E[(R+1)%E.length],b=S[0]-O[0],D=S[1]-O[1],U=[],z=[],W=R===E.length?B=>B.p[2]-c[0]:R>E.length?B=>c[1]-B.p[2]:B=>b*(B.q[1]-O[1])-D*(B.q[0]-O[0]);for(let B=0;B<N.length;B+=1){let G=N[B],V=N[(B+1)%N.length],Z=W(G),tt=W(V);if(Z>=0&&U.push(G),Z<=0&&z.push(G),Z>0&&tt<0||Z<0&&tt>0){let et=Z/(Z-tt),ot=(It,Ee)=>It.map((se,qt)=>se+(Ee[qt]-se)*et),Ot={p:ot(G.p,V.p),n:ot(G.n,V.n),q:ot(G.q,V.q)};U.push(Ot),z.push(Ot)}}z.length>2&&P.push(z),N=U.length>2?U:[]}N.length&&ne(Ri(N.map(R=>R.q)))>1e-9?(T=!0,g.push([N,x]),C.push(...P)):C.push(A)}M=C}if(!T){m.push(x);continue}for(let E of M)this.fan(m,E,x.m,x.k)}if(n!==null)for(let[x,y]of g)this.fan(m,s.in?x.map(v=>({p:v.p.map((M,T)=>M-o[T]*s.in),n:v.n})):x,n,s.k||y.k);return this.t=m,_&&this.t.push(..._),this}where(t,e,n={}){let s=[];for(let r of this.t){if((n.of||["body"]).indexOf(r.m)<0||n.on&&r.k!==n.on){s.push(r);continue}let a=r.p.map((c,h)=>({p:c,n:r.n[h],d:t(c,r.n[h])})),o=[],l=[];a.forEach((c,h)=>{let u=a[(h+1)%3];if((c.d>=0?o:l).push(c),c.d>0&&u.d<0||c.d<0&&u.d>0){let d=c.d/(c.d-u.d),p=(m,g)=>m.map((_,x)=>_+(g[x]-_)*d),f={p:p(c.p,u.p),n:p(c.n,u.n)};o.push(f),l.push(f)}}),o.length>2&&this.fan(s,o,e,r.k),l.length>2&&this.fan(s,l,r.m,r.k)}return this.t=s,this}above(t,e,n){let s=rt(t);return this.where(r=>r[1]-s(r[2]),e,n)}panel(t,e="body",n="k"){let s=[0,1,2].map(c=>t[1][c]-t[0][c]),r=[0,1,2].map(c=>t[2][c]-t[0][c]),a=[s[1]*r[2]-s[2]*r[1],s[2]*r[0]-s[0]*r[2],s[0]*r[1]-s[1]*r[0]],o=lt(...a),l=t.reduce((c,h)=>[c[0]+h[0]/t.length,c[1]+h[1]/t.length,c[2]+h[2]/t.length],[0,0,0]);a=a.map(c=>c/o),a[0]*l[0]+a[1]*(l[1]-this.D.H*.45)+a[2]*(l[2]-this.D.L/2)*.3<0&&(a=a.map(c=>-c));for(let c=1;c<t.length-1;c+=1)this.t.push({p:[t[0],t[c],t[c+1]],n:[a,a,a],m:e,k:n});return this}fan(t,e,n,s){for(let r=1;r<e.length-1;r+=1){let a=e[0],o=e[r],l=e[r+1],c=[0,1,2].map(u=>o.p[u]-a.p[u]),h=[0,1,2].map(u=>l.p[u]-a.p[u]);lt(c[1]*h[2]-c[2]*h[1],c[2]*h[0]-c[0]*h[2],c[0]*h[1]-c[1]*h[0])>2e-8&&t.push({p:[a.p,o.p,l.p],n:[a.n,o.n,l.n],m:n,k:s})}}border(t,e,n){let{d:s}=An[t],r=[],a=[];e.forEach((l,c)=>{let h=e[(c+1)%e.length],u=Y(1,Math.ceil(lt(h[0]-l[0],h[1]-l[1])/(.05/this.q)));for(let d=0;d<u;d+=1)r.push([K(l[0],h[0],d/u),K(l[1],h[1],d/u)])});let o=r.map(l=>this.hit(t,Y(l[0],t==="side"?-9:0),l[1],n.on));for(let l=0;l<r.length;l+=1){let c=o[l],h=o[(l+1)%r.length];if(!c||!h||t!=="side"&&r[l][0]<1e-4&&r[(l+1)%r.length][0]<1e-4)continue;let u=v=>v.map((M,T)=>M-s[T]*n.in),d=c.p,p=h.p,f=u(p),m=u(d),g=[0,1,2].map(v=>p[v]-d[v]),_=[g[1]*s[2]-g[2]*s[1],g[2]*s[0]-g[0]*s[2],g[0]*s[1]-g[1]*s[0]],x=lt(..._)||1,y=_.map(v=>-v/x);a.push({p:[d,p,f],n:[y,y,y],m:n.wall||"dark",k:"w"},{p:[d,f,m],n:[y,y,y],m:n.wall||"dark",k:"w"})}return a}line(t,e,n,s,r={}){return this.lines.push([t,r.smooth?ke(e,r.smooth,r.closed):e,n,s,r]),this}drawLine(t,e,n,s,r){if(this.q<.3&&!dl.has(s)&&(s==="gap"||n<=.036))return;let a=[],o=(r.step||.035)/this.q;r.closed&&(e=[...e,e[0]]);for(let f=0;f<e.length-1;f+=1){let m=e[f],g=e[f+1],_=Y(1,Math.ceil(lt(g[0]-m[0],g[1]-m[1])/o));for(let x=0;x<_;x+=1)a.push([K(m[0],g[0],x/_),K(m[1],g[1],x/_)])}a.push(e[e.length-1]);let l=typeof n=="function"?n:()=>n,c=r.up||0,h=r.off??.0025,u=a.map((f,m)=>{let g=a[Y(0,m-1)],_=a[X(a.length-1,m+1)],x=lt(_[0]-g[0],_[1]-g[1])||1,y=-(_[1]-g[1])/x,v=(_[0]-g[0])/x,M=l(m/(a.length-1))/2,T=this.hit(t,f[0],f[1],r.on),E=[1,-1].map(C=>this.hit(t,t==="side"?f[0]+y*M*C:Y(0,f[0]+y*M*C),f[1]+v*M*C,r.on)||T);return T||E[0]&&E[1]?E:null}),d=(f,m)=>f.p.map((g,_)=>g+f.n[_]*m),p=(f,m,g,_)=>this.t.push({p:[f,m,g],n:_,m:s,k:"l"});for(let f=0;f<u.length-1;f+=1){if(!u[f]||!u[f+1]||!u[f][0]||!u[f][1]||!u[f+1][0]||!u[f+1][1])continue;let[m,g]=u[f],[_,x]=u[f+1];if(lt(m.p[0]-_.p[0],m.p[1]-_.p[1],m.p[2]-_.p[2])>(r.jump||.16))continue;let y=h+c,v=d(m,y),M=d(g,y),T=d(x,y),E=d(_,y);if(p(v,M,T,[m.n,g.n,x.n]),p(v,T,E,[m.n,x.n,_.n]),c)for(let[C,A,N]of[[m,_,1],[g,x,-1]]){let P=d(C,y),R=d(A,y),O=d(C,-.004),S=d(A,-.004),b=[0,1,2].map(z=>(m.p[z]-g.p[z])*N),D=lt(...b)||1,U=b.map(z=>z/D);p(P,R,S,[U,U,U]),p(P,S,O,[U,U,U])}}}text(t,e,n,s,r,a,o={}){return this.words.push([t,e,n,s,r,a,o]),this}drawText(t,e,n,s,r,a,o){if(this.q<.3)return;let l=r/6,c=(o.gap??1.6)*l,h=o.wide??1,u=[...e].map(m=>ul[m]||[]),d=u.map(m=>(m.length?Y(...m.flat().map(g=>g[0])):2.4)*l*h),p=d.reduce((m,g)=>m+g+c,-c),f=o.w??r*.17;for(let m of t==="side"?[1,-1]:[1]){let g=-p/2;u.forEach((_,x)=>{for(let y of _){let v=y.map(([C,A])=>[g+C*l*h,s-r/2+A*l]),M=v.map(([C,A])=>t==="rear"?[n+C,A]:[n-C*m,A]),T=[];for(let C=0;C<M.length-1;C+=1){let A=Y(1,Math.ceil(lt(M[C+1][0]-M[C][0],M[C+1][1]-M[C][1])/.05));for(let N=0;N<A;N+=1)T.push([K(M[C][0],M[C+1][0],N/A),K(M[C][1],M[C+1][1],N/A)])}T.push(M[M.length-1]);let E=T.map((C,A)=>{let N=T[Y(0,A-1)],P=T[X(T.length-1,A+1)],R=lt(P[0]-N[0],P[1]-N[1])||1,O=-(P[1]-N[1])/R*f/2,S=(P[0]-N[0])/R*f/2,b=(A===0?-1:A===T.length-1?1:0)*f*.4,D=(P[0]-N[0])/R*b,U=(P[1]-N[1])/R*b;return[1,-1].map(z=>{let W=C[0]+O*z+D,B=C[1]+S*z+U,G=t==="side"?m<0:W<0,V=this.hit(t,t==="side"?W:ne(W),B,o.on);return V&&{p:V.p.map((Z,tt)=>(tt===0&&G?-1:1)*(Z+V.n[tt]*(o.up??.004))),n:V.n.map((Z,tt)=>tt===0&&G?-Z:Z)}})});for(let C=0;C<E.length-1;C+=1){let[A,N]=E[C],[P,R]=E[C+1];!A||!N||!R||!P||this.solo.push({p:[A.p,N.p,R.p],n:[A.n,N.n,R.n],m:a},{p:[A.p,R.p,P.p],n:[A.n,R.n,P.n],m:a})}}g+=d[x]+c})}}arch(t,e,n,s,r={}){let a=r.flat??0,o=[],l=-.35,c=Ut(30,this.q,8),h=r.at?(p,f=n)=>r.at(p,f).map((m,g)=>m+[t,e][g]):(p,f=n)=>{let m=J(p),g=Q(p),_=a?zt(zt(ne(m),2+a)+zt(ne(g),2+a),-1/(2+a)):1;return[t+m*f*_,e+g*f*_]};for(let p=0;p<=c;p+=1)o.push(h(l+(st-2*l)*p/c));let u=o.map(p=>this.hit("side",p[0],p[1],"k")),d=r.in??.3;this.paint("side",[...o,[o[c][0],-.1],[o[0][0],-.1]],null,{on:"k",min:.02});for(let p=0;p<c;p+=1){let f=u[p],m=u[p+1];if(!f||!m)continue;let g=[J(l+(st-2*l)*(p+.5)/c),Q(l+(st-2*l)*(p+.5)/c)],_=[0,-g[1],-g[0]],x=(C,A)=>[C.p[0]-A,C.p[1],C.p[2]],y=.03;for(let[C,A,N]of[[0,y,r.lip||"body"],[y,d,"gap"]]){let P=x(f,C),R=x(m,C),O=x(m,A),S=x(f,A);this.t.push({p:[P,R,O],n:[_,_,_],m:N,k:"w"},{p:[P,O,S],n:[_,_,_],m:N,k:"w"})}let v=Y(.05,f.p[0]-d),M=[v,e,t],T=[v,f.p[1],f.p[2]],E=[v,m.p[1],m.p[2]];this.t.push({p:[M,T,E],n:[[1,0,0],[1,0,0],[1,0,0]],m:"gap",k:"w"})}if(s){let[p,f,m]=s;this.line("side",ie(0,c,c).map(g=>h(l+.1+(st-2*l-.2)*g/c,n+p/2+.012)),p,f,{up:this.q<.3?0:m,on:"k",step:.05})}return this}floor(t,e=.72){let n=this.g,s=this.D.L,[r,a]=[this.D.wz[0],this.D.wz[this.D.wz.length-1]];return n.set(...w.gap),n.box(this.D.W*e,.04,a-r+s*.22,0,t+.03,(r+a)/2+s*.01),this}build(t={}){this.grids={};for(let o of this.lines)this.drawLine(...o);for(let o of this.words)this.drawText(...o);let{g:e}=this,n={...w,...t},s=new Map;for(let o of this.t){let l=s.get(o.m);l||s.set(o.m,l=[]),l.push(o)}let r=null,a=o=>{for(let[l,c]of o){let h=Array.isArray(l)?l:n[l];if(!h)throw new Error(`material yo'q: ${l}`);e.set(...h),(d=>c===r?d():j(e,d))(()=>{for(let{p:d,n:p}of c){let[f,m,g]=d,_=[m[0]-f[0],m[1]-f[1],m[2]-f[2]],x=[g[0]-f[0],g[1]-f[1],g[2]-f[2]],y=[_[1]*x[2]-_[2]*x[1],_[2]*x[0]-_[0]*x[2],_[0]*x[1]-_[1]*x[0]];y[0]*(p[0][0]+p[1][0])+y[1]*(p[0][1]+p[1][1])+y[2]*(p[0][2]+p[1][2])<0?e.tri(f,g,m,p[0],p[2],p[1]):e.tri(f,m,g,p[0],p[1],p[2])}})}};a(s);for(let o of this.solo)r=[o],a([[o.m,r]]);return e.build()}};function ys(i){let t=i.q||1,e=Ci(new Te,t),{R:n,w:s,n:r=10,kind:a="spoke"}=i,o=i.rim||n*.72,l=Ut(44,t,10),c={...w,...i.mats||{}},h=S=>e.set(...Array.isArray(S)?S:c[S]),u=(S,b=l)=>{b=X(b,l);let D=S.map((W,B)=>{let G=S[Y(0,B-1)],V=S[X(S.length-1,B+1)],Z=V[1]-G[1],tt=-(V[0]-G[0]),et=lt(Z,tt)||1;return[Z/et,tt/et]}),U=(W,B)=>[S[W][1],J(B)*S[W][0],Q(B)*S[W][0]],z=(W,B)=>[D[W][1],J(B)*D[W][0],Q(B)*D[W][0]];for(let W=0;W<b;W+=1){let B=W/b*xt,G=(W+1)/b*xt;for(let V=0;V<S.length-1;V+=1)e.tri(U(V,B),U(V+1,G),U(V+1,B),z(V,B),z(V+1,G),z(V+1,B)),e.tri(U(V,B),U(V,G),U(V+1,G),z(V,B),z(V,G),z(V+1,G))}},d=s/2,p=n-o,f=X(.012,p*.12);h("tyre");let m=[];if(t>.5)for(let S of[-.27,0,.27])m.push([n,s*S-.009],[n-.009,s*S-.007],[n-.009,s*S+.007],[n,s*S+.009]);u([[o-.004,-d+.012],[o+p*.3,-d-f],[n-p*.22,-d+.001],[n-.006,-d+.022],...m,[n-.006,d-.022],[n-p*.22,d-.001],[o+p*.3,d+f],[o-.004,d-.012]]),i.wall&&(h(i.wall),u([[o+p*.28,d+f+.001],[o+p*.55,d+f*.8+.001]]));let g=d-.004,_=i.col||"satin",x=i.deep??s*.28,y=i.lip??.012;if(h(i.lipCol||_),u([[o-.004,g-.006],[o+.004,g+.004],[o-y*.6,g+.005],[o-y,g-.004],[o-y-.008,g-.03]]),h(i.barrel||"steel"),u([[o-y-.008,g-.03],[o-.03,g-s*.5],[o-.012,-d+.02]],32),a==="cover"){h(_),u([[o-y,g-.004],[o*.8,g-.02],[o*.62,g-.012],[o*.56,g+.014],[o*.34,g+.022],[.001,g+.026]],36),h("gap");for(let S=0;S<r;S+=1){let b=S/r*xt;e.push(0,0,0,b,0,0),e.box(.004,o*.1,o*.17,g-.012,o*.72,0),e.pop()}return i.cap&&(h(i.cap),u([[o*.3,g+.022],[o*.27,g+.05],[.001,g+.056]],24)),e.build()}let v=i.hub??.17,M=o*v,T=o-y*.5,E=S=>g-.006-x*zt(1-S,i.bow??1.6),C=i.wa??.3,A=i.wb??.2,N=i.tk??.045,P=(S,b,D,U,z,W,B,G)=>{let V=t<1?1:5,Z=ie(0,1,V).map(tt=>{let et=K(D,U,tt),ot=K(M,T,et),Ot=K(S,b,tt),It=K(z,W,tt)*o*.5,Ee=E(et),se=J(Ot),qt=Q(Ot),Ht=(Pt,Cs)=>[Ee+Cs,se*ot-qt*Pt,qt*ot+se*Pt];return[Ht(-It,-.006),Ht(-It*.72,0),Ht(It*.72,0),Ht(It,-.006),Ht(It*.8,-N),Ht(-It*.8,-N)]});for(let tt=0;tt<V;tt+=1){let et=Z[tt],ot=Z[tt+1];h(B),e.quad(et[1],et[2],ot[2],ot[1]),!(t<.3)&&(h(G||B),e.quad(et[0],et[1],ot[1],ot[0]),e.quad(et[2],et[3],ot[3],ot[2]),e.quad(et[3],et[4],ot[4],ot[3]),e.quad(et[5],et[0],ot[0],ot[5]))}},R=_,O=i.side||_;for(let S=0;S<r;S+=1){let b=S/r*xt+(i.turn||0),D=st/r;if(a==="spoke")P(b,b+(i.tw||0),0,1,C,A,R,O);else if(a==="twin")for(let U of[-1,1])P(b+U*D*(i.in??.28),b+U*D*(i.out??.5)+(i.tw||0),0,1,C,A,R,O);else if(a==="Y"){let U=i.fork??.42;P(b,b,0,U+.04,C,C*.9,R,O);for(let z of[-1,1])P(b+z*.02,b+z*D*(i.out??.55),U,1,C*.62,A,R,O)}else if(a==="V")for(let U of[-1,1])P(b,b+U*D*(i.out??.8),0,1,C,A,R,O)}if(a==="disc"&&(h(R),u([[o-y,g-.004],[o*.9,g-.001],[o*.5,g-.012],[o*.2,g-.01]],40),r)){h(O);for(let S=0;S<r;S+=1){let b=S/r*xt;e.push(0,0,0,b,0,0),e.box(.004,o*.42,o*.045,g-.006,o*.4,0),e.pop()}}if(h(i.hubCol||R),e.cylX(M*1.12,.03,24,E(0)-.012,0,0),h(i.cap||"gloss"),e.cylX(M*.62,.034,20,E(0)-.01,0,0),i.glow&&(h([i.glow,3.2,.3,0]),u([[o-.004,g+.008],[o-.022,g+.01],[o-.03,g+.002]])),i.lock)h(i.lock),e.cylX(M*.5,.05,6,E(0),0,0);else if(a!=="disc"){h("steel");for(let S=0;S<5;S+=1){let b=S/5*xt;e.cylX(o*.022,.012,6,E(0)+.003,J(b)*M*.86,Q(b)*M*.86)}}return e.build()}function Ms(i,t){let e=Ci(new Te,i.q||1),n=i.rim||i.R*.72,s=i.brake??.8,r=i.w*.02;if(e.set(...w.gap),e.cylX(n*.97,.01,28,-i.w*.3,0,0),!s||i.q<.3)return e.build();e.set(...i.discCol?[i.discCol,0,.4,.5]:w.disc),e.cylX(n*s,.03,36,r,0,0),e.set(...w.dark),e.cylX(n*s*.52,.036,24,r,0,0),e.set(i.cal||"#c4161c",0,.3,.2);let a=t?1:-1;for(let o=0;o<7;o+=1){let l=a*(st/2)+(o-3)*.13,c=J(l),h=Q(l);e.push(r,c*n*s*.84,h*n*s*.84,l),e.box(.085,n*s*.34,n*s*.125,0,-n*s*.17,0),e.pop()}return e.build()}var Ii=(i,t,e)=>Math.exp(-(((i-t)/e)**2)),Ss=["#a9a49a",0,.2,.75,0],Rn=["#aeb4be",0,.18,.85,0],q={};q.porsche={L:4.52,W:1.852,H:1.298,wz:[1.02,3.47],color:"#dc2626",wheel:[{R:.342,w:.25,rim:.256},{R:.36,w:.31,rim:.27}],rim:{kind:"twin",n:10,wa:.16,wb:.11,in:.2,out:.5,col:"satin",cal:"#c4161c",deep:.05},bot:[[0,.17],[.5,.15],[1.5,.15],[3,.16],[4.1,.2],[4.52,.27]],sh:[[0,.5],[.1,.565],[.3,.68],[.6,.775],[1,.825],[1.4,.85],[1.8,.88],[2.6,.905],[3.1,.935],[3.5,.94],[3.9,.905],[4.25,.85],[4.52,.8]],top:[[0,.5],[.1,.545],[.35,.63],[.7,.71],[1.1,.79],[1.45,.865],[1.8,.9],[3.3,.98],[3.9,.93],[4.25,.86],[4.52,.8]],w:[[0,.84],[.5,.885],[1.02,.905],[1.6,.878],[2.3,.872],[2.9,.895],[3.45,.926],[4,.905],[4.52,.82]],sec:[[0,[.06,.02,0,.01,.06,.12,.2]],[1.02,[.06,.02,0,0,.035,.075,.155]],[2.2,[.075,.04,.012,0,.028,.05,.08]],[3.45,[.06,.02,0,0,.035,.08,.17]],[4.5,[.1,.04,.01,0,.03,.07,.15]]],nose:[[0,.1],[.25,.02],[.45,0],[.7,.03],[.9,.09],[1,.15]],tail:[[0,.17],[.25,.07],[.5,.01],[.75,0],[.92,.03],[1,.08]],front:[.75,.26,3.2],back:[.7,.2,3.4],lk:2.4,cab:{top:[[1.36,.84],[1.55,.955],[1.8,1.1],[2.05,1.225],[2.3,1.287],[2.5,1.298],[2.8,1.278],[3.2,1.185],[3.6,1.055],[4,.935],[4.25,.85]],peak:2.5,w:[[1.3,.74],[1.8,.79],[2.4,.8],[3,.775],[3.6,.7],[4.25,.6]],tum:[[1.4,.5],[2.4,.48],[3.6,.62]],bf:.34,br:.34,crown:.045,r:.1},draw(i,t){i.arch(1.02,.342,.378),i.arch(3.47,.36,.398),i.paint("side",[[1.66,.915],[1.98,1.13],[2.22,1.215],[2.55,1.232],[2.86,1.185],[3.12,1.095],[3.36,.985],[3.3,.955],[2.5,.925]],"glass",{on:"c",r:.03}),i.paint("front",[[0,.845],[.66,.845],[.7,.9],[.535,1.17],[.4,1.235],[0,1.262]],"glass",{on:"c",r:.03}),i.paint("top",[[0,2.95],[.36,2.98],[.45,3.12],[.5,3.6],[.44,3.82],[0,3.86]],"glass",{on:"c",r:.05}),i.line("side",[[2.71,.92],[2.74,1.215]],.035,"gloss",{on:"c"}),i.line("side",[[1.63,.87],[1.585,.62],[1.62,.36],[1.7,.27],[2.45,.27],[2.62,.32],[2.74,.5],[2.76,.72],[2.7,.91]],.007,"gap",{smooth:5}),i.line("top",[[0,.3],[.4,.36],[.56,.55],[.6,.9],[.6,1.33]],.007,"gap",{smooth:5,on:"k"}),i.paint("side",[[2.42,.735],[2.63,.745],[2.63,.775],[2.42,.765]],"gloss",{r:.012}),i.paint("front",$(.665,.655,.118,30,.135),"gloss"),i.paint("front",$(.665,.655,.105,30,.122),"lens");for(let[e,n]of[[-1,-1],[1,-1],[-1,1],[1,1]])i.paint("front",$(.665+e*.043,.655+n*.05,.024,14),"led");i.paint("front",$(.665,.655,.03,16),"gloss"),i.paint("front",[[0,.215],[.36,.215],[.4,.335],[0,.335]],"mesh",{in:.05,r:.02}),i.paint("front",[[.46,.205],[.8,.235],[.82,.36],[.47,.355]],"mesh",{in:.05,r:.02}),i.paint("front",[[.48,.395],[.8,.4],[.8,.418],[.48,.413]],"drl",{r:.005}),i.line("front",[[0,.2],[.5,.19],[.8,.215]],.03,"gloss",{up:.012}),i.paint("rear",[[0,.795],[.6,.795],[.84,.775],[.84,.72],[.55,.745],[0,.765]],"redg",{r:.008}),i.line("rear",[[0,.782],[.6,.78],[.81,.757]],.014,"red"),i.paint("rear",[[0,.245],[.8,.26],[.76,.4],[.36,.41],[.33,.345],[0,.345]],"plastic",{r:.02}),de(t,[[.43,.295],[.55,.295]],4.45,.05);for(let e=0;e<9;e+=1)i.line("top",[[.02+e*.05,3.93],[.02+e*.05,4.1]],.022,"gap",{step:.05});i.line("top",[[0,4.17],[.45,4.16],[.62,4.08]],.006,"gap"),i.line("rear",[[0,.845],[.5,.842],[.72,.82]],.012,"gloss"),ft(t,.985,1.76,.965,.21),i.floor(.16)},plate:[[.3,.02],[.5,4.53]]};q.bmw={L:5,W:1.903,H:1.47,wz:[.89,3.872],color:"#eef2f7",wheel:[{R:.35,w:.275,rim:.264},{R:.354,w:.285,rim:.264}],rim:{kind:"Y",n:10,wa:.16,wb:.1,fork:.5,out:.5,col:["#a8874e",0,.28,.9,0],cal:"#c4161c",deep:.06},bot:[[0,.2],[.5,.17],[1.5,.17],[3.4,.18],[4.4,.22],[5,.33]],sh:[[0,.6],[.06,.7],[.25,.8],[.6,.88],[1,.935],[1.5,.97],[2.2,.985],[3.2,1.01],[3.9,1.04],[4.5,1.05],[4.86,1.045],[5,.99]],top:[[0,.6],[.06,.74],[.25,.845],[.6,.925],[1,.97],[1.5,1.01],[4.2,1.08],[4.6,1.085],[4.88,1.075],[5,.99]],w:[[0,.84],[.4,.915],[.89,.945],[1.6,.935],[2.6,.928],[3.4,.94],[3.87,.951],[4.5,.935],[5,.87]],sec:[[0,[.04,.01,0,.01,.05,.1,.17]],[.89,[.06,.02,0,0,.03,.07,.16]],[1.7,[.05,.03,.02,.01,0,.03,.075]],[3.2,[.05,.03,.02,.01,0,.03,.075]],[3.9,[.06,.02,0,0,.012,.05,.14]],[5,[.08,.03,0,0,.03,.07,.15]]],nose:[[0,.07],[.2,.02],[.45,0],[.7,.015],[.9,.05],[1,.1]],tail:[[0,.16],[.25,.06],[.45,.01],[.7,.02],[.92,.015],[1,.05]],front:[.72,.22,4.2],back:[.62,.13,4.6],lk:3,lid:(i,t,e)=>t>.15&&t<1.6?.012*Ii(i/e,.62,.09):0,cab:{top:[[1.4,.95],[1.62,1.08],[1.95,1.27],[2.25,1.4],[2.55,1.458],[2.85,1.47],[3.2,1.452],[3.6,1.37],[3.95,1.245],[4.3,1.1],[4.42,1.05]],peak:2.85,w:[[1.4,.8],[2.2,.835],[3.2,.83],[4,.79],[4.4,.74]],tum:[[1.4,.44],[2.6,.41],[4,.5]],bf:.3,br:.22,crown:.05,r:.085},draw(i,t){i.arch(.89,.35,.385),i.arch(3.872,.354,.392),Vt(i,{dlo:[[1.78,1.035],[2.12,1.255],[2.42,1.365],[2.85,1.392],[3.25,1.365],[3.62,1.255],[3.9,1.115],[3.8,1.075],[2.8,1.05]],old:[[0,1],[.73,1],[.755,1.05],[.585,1.33],[.5,1.385],[0,1.425]],orqa:[[0,1.1],[.66,1.1],[.69,1.13],[.555,1.34],[.47,1.365],[0,1.395]],ust:[[[2.79,1.05],[2.8,1.4],.075],[[3.55,1.06],[3.5,1.31],.028]],xrom:"gloss"}),i.line("side",[[1.72,.98],[1.66,.75],[1.66,.42],[1.72,.285],[2.6,.285],[2.755,.3],[2.775,.55],[2.765,1.045]],.007,"gap",{smooth:5}),i.line("side",[[2.79,.29],[3.28,.29],[3.42,.42],[3.52,.62],[3.7,.8],[3.8,.95],[3.8,1.06]],.007,"gap",{smooth:5}),Ft(i,2.53,.86),Ft(i,3.5,.885),i.line("side",[[1.34,.8],[1.55,.83]],.02,"gloss"),i.paint("side",[[1.33,.7],[1.56,.745],[1.55,.82],[1.35,.8]],"gloss",{r:.015}),i.line("top",[[0,.1],[.36,.13],[.62,.3],[.72,.62],[.74,1.35]],.007,"gap",{smooth:5,on:"k"}),i.paint("top",[[.16,.62],[.44,.6],[.48,.92],[.2,.98]],"carbon",{r:.03,on:"k"}),i.paint("front",vt([[.03,.5],[.29,.515],[.345,.6],[.33,.735],[.05,.745],[.03,.72]],.035),"mesh",{in:.03});for(let e=0;e<6;e+=1)i.line("front",[[.065+e*.047,.53],[.062+e*.049,.72]],.011,"gloss",{up:.012,off:.012});i.line("front",vt([[.03,.5],[.29,.515],[.345,.6],[.33,.735],[.05,.745],[.03,.72]],.035),.016,["#a8874e",0,.25,.9,0],{closed:!0,up:.012}),i.paint("front",[[.41,.655],[.47,.612],[.72,.63],[.86,.685],[.895,.765],[.7,.735],[.42,.715]],"lamp",{r:.02});for(let e of[.52,.7])i.paint("front",$(e,.675,.034,18,.031),"lens"),i.paint("front",$(e,.675,.017,12),"led"),i.line("front",[[e-.055,.705],[e-.05,.647],[e+.035,.642]],.012,["#ffd98a",3.4,.3,0,0]);i.paint("front",[[0,.235],[.42,.235],[.37,.445],[0,.455]],"mesh",{in:.05,r:.03}),i.paint("front",[[.47,.24],[.83,.27],[.86,.48],[.74,.5],[.52,.42]],"mesh",{in:.06,r:.03}),i.line("front",[[0,.215],[.55,.21],[.84,.235]],.035,"carbon",{up:.03}),i.paint("rear",[[.4,.885],[.46,.83],[.86,.8],[.96,.84],[.96,.965],[.8,.975],[.42,.955]],"redg",{r:.02,s:[4.62,5]}),i.line("rear",[[.44,.935],[.84,.95],[.885,.93],[.885,.85]],.022,"red",{smooth:4}),i.line("rear",[[.48,.865],[.84,.835]],.016,"redl"),i.line("rear",[[.395,.97],[.41,.84],[.46,.76]],.006,"gap"),i.line("rear",[[0,.755],[.46,.76]],.006,"gap"),i.paint("rear",[[0,.3],[.62,.3],[.72,.42],[.55,.5],[0,.5]],"carbon",{r:.03}),i.paint("rear",[[.77,.42],[.86,.44],[.87,.56],[.78,.54]],"gloss",{r:.02}),de(t,[[.42,.375],[.555,.375]],4.96,.052,"gloss"),Gt(t,[.09,.23],4.95,.27,.16,.3),i.line("rear",[[0,1.075],[.5,1.075],[.74,1.045]],.03,"carbon",{up:.022}),ft(t,.99,1.93,1.075,.2,{col:"carbon"}),i.floor(.17)},plate:[[.36,.02],[.66,4.99]]};q.maybach={L:5.47,W:1.921,H:1.51,wz:[.9,4.296],color:"#1c1917",wheel:[{R:.362,w:.255,rim:.266},{R:.364,w:.285,rim:.266}],rim:{kind:"disc",n:20,col:["#b9bec8",0,.16,.95,0],side:"gap",cal:"#8d949f",cap:"chrome"},bot:[[0,.21],[.5,.19],[4.4,.2],[5.47,.33]],sh:[[0,.62],[.05,.74],[.2,.84],[.6,.92],[1.1,.975],[1.6,1],[2.6,1.015],[3.8,1.03],[4.6,1.02],[5.1,.985],[5.35,.96],[5.47,.9]],top:[[0,.62],[.05,.78],[.2,.885],[.6,.965],[1.1,1.02],[1.6,1.05],[4.7,1.07],[5.1,1.045],[5.36,1.01],[5.47,.9]],w:[[0,.86],[.4,.92],[.9,.945],[1.7,.945],[3.4,.95],[4.3,.96],[4.9,.945],[5.47,.85]],sec:[[0,[.04,.01,0,.01,.04,.08,.15]],[.9,[.06,.02,0,0,.03,.07,.15]],[1.8,[.05,.02,.01,0,.012,.04,.085]],[3.8,[.05,.02,.01,0,.012,.04,.085]],[4.4,[.06,.02,0,0,.03,.07,.15]],[5.47,[.08,.03,0,0,.04,.09,.18]]],nose:[[0,.06],[.2,.01],[.5,0],[.8,.01],[1,.07]],tail:[[0,.14],[.25,.05],[.5,.01],[.8,0],[1,.07]],front:[.7,.2,4],back:[.7,.18,3.8],lk:2.8,lid:(i,t,e)=>t>.1&&t<1.7?.01*Ii(i/e,.5,.08):0,cab:{top:[[1.55,.99],[1.8,1.14],[2.15,1.34],[2.5,1.46],[2.85,1.505],[3.2,1.51],[3.7,1.49],[4.15,1.4],[4.5,1.25],[4.82,1.085],[4.9,1.04]],peak:3.1,w:[[1.5,.81],[2.4,.845],[3.7,.84],[4.5,.79],[4.9,.73]],tum:[[1.5,.43],[2.8,.4],[4.5,.5]],bf:.28,br:.24,crown:.055,r:.09},draw(i,t){i.arch(.9,.362,.396),i.arch(4.296,.364,.4),i.above([[0,.86],[.5,.84],[1.4,.815],[4.6,.85],[5.5,.8]],Ss),Vt(i,{dlo:[[1.95,1.06],[2.32,1.3],[2.65,1.4],[3.1,1.432],[3.65,1.415],[4.05,1.33],[4.36,1.17],[4.25,1.09],[3,1.065]],old:[[0,1.02],[.74,1.02],[.765,1.07],[.6,1.36],[.5,1.42],[0,1.465]],orqa:[[0,1.09],[.66,1.09],[.69,1.12],[.565,1.37],[.47,1.405],[0,1.435]],ust:[[[2.98,1.06],[2.99,1.43],.07],[[4.02,1.08],[3.93,1.37],.05,"body"]],xrom:"chrome"}),i.line("side",[[1.8,1],[1.72,.8],[1.7,.4],[1.76,.29],[2.8,.29],[2.95,.32],[2.965,1.05]],.007,"gap",{smooth:5}),i.line("side",[[2.985,.3],[3.75,.3],[3.87,.42],[3.97,.62],[4.15,.84],[4.2,1.07]],.007,"gap",{smooth:5}),Ft(i,2.7,.87,"chrome",.21),Ft(i,3.86,.89,"chrome",.21),i.line("side",[[.62,.845],[1.5,.815],[3,.83],[4.5,.845],[5.2,.825]],.006,"chrome",{up:.003}),i.line("side",[[1.36,.31],[3.82,.31]],.022,"chrome",{up:.006}),i.line("top",[[0,.16],[0,1.6]],.012,"chrome",{on:"k",up:.006}),i.line("top",[[.33,.12],[.55,.4],[.7,.9],[.75,1.5]],.007,"gap",{smooth:5,on:"k"});let e=[[0,.455],[.36,.455],[.405,.5],[.385,.8],[.34,.845],[0,.85]];i.paint("front",e,"mesh",{in:.04,r:.03});for(let n=0;n<13;n+=1)i.line("front",[[.014+n*.029,.47],[.014+n*.0275,.835-n*.001]],.01,"chrome",{up:.012,off:.016});i.line("front",e,.024,"chrome",{up:.014}),i.paint("front",[[.45,.8],[.47,.7],[.6,.655],[.88,.7],[.95,.8],[.8,.845],[.55,.835]],"lamp",{r:.025,s:[0,.62]}),i.line("front",[[.49,.8],[.7,.815],[.86,.79]],.013,"drl");for(let n of[.58,.7,.81])i.paint("front",$(n,.745,.026,14),"led");i.paint("front",[[0,.245],[.5,.245],[.46,.385],[0,.385]],"mesh",{in:.04,r:.02}),i.paint("front",[[.56,.25],[.86,.28],[.88,.42],[.62,.4]],"mesh",{in:.04,r:.03}),i.line("front",[[0,.232],[.5,.23],[.87,.265]],.02,"chrome",{up:.012}),i.line("front",[[.58,.33],[.87,.355]],.012,"chrome",{up:.008}),t.set(...w.chrome),t.cylZ(.035,.012,20,0,.955,.3),t.cyl(.004,.004,.06,6,0,.885,.3),i.paint("rear",[[.36,.835],[.62,.8],[.96,.77],[.97,.87],[.8,.905],[.36,.9]],"redg",{r:.02,s:[4.98,5.5]}),i.line("rear",[[.4,.868],[.72,.862],[.88,.835]],.022,"red"),i.line("rear",[[0,.905],[.36,.905],[.8,.91]],.014,"chrome",{up:.006}),i.line("rear",[[.33,1],[.345,.8],[.4,.62],[0,.6]],.006,"gap"),i.paint("rear",[[0,.32],[.8,.33],[.72,.42],[0,.42]],"gloss",{r:.02}),i.line("rear",[[0,.43],[.75,.43],[.86,.4]],.014,"chrome",{up:.006}),i.paint("rear",[[.46,.335],[.7,.34],[.7,.405],[.46,.405]],"chrome",{r:.02}),i.paint("rear",[[.48,.347],[.68,.352],[.68,.393],[.48,.393]],"gap",{r:.015}),ft(t,1,2.1,1.1,.2,{col:Ss}),i.floor(.19)},plate:[[.33,.02],[.7,5.44]]};q.phantom={L:5.76,W:2.018,H:1.646,wz:[.87,4.422],color:"#312e81",wheel:[{R:.392,w:.265,rim:.28},{R:.396,w:.295,rim:.28}],rim:{kind:"twin",n:9,wa:.18,wb:.13,in:.24,out:.42,col:["#c3c9d2",0,.14,.95,0],cal:"#8d949f",deep:.03,cap:"chrome"},bot:[[0,.24],[.5,.21],[4.4,.22],[5.76,.36]],sh:[[0,.72],[.05,.88],[.15,.96],[.5,1.01],[1.1,1.055],[1.7,1.08],[3,1.09],[4.2,1.08],[5,1],[5.5,.92],[5.76,.84]],top:[[0,.72],[.05,.95],[.15,1.03],[.5,1.075],[1.1,1.11],[1.7,1.13],[4.8,1.1],[5.2,1.03],[5.6,.95],[5.76,.84]],w:[[0,.9],[.4,.96],[.9,.985],[1.7,.99],[3.5,1],[4.4,1],[5.1,.97],[5.76,.84]],sec:[[0,[.03,.01,0,0,.02,.06,.12]],[.9,[.05,.02,0,0,.025,.06,.14]],[1.8,[.05,.02,.01,0,.012,.04,.09]],[4.2,[.05,.02,.01,0,.02,.05,.1]],[5.76,[.08,.03,0,.01,.06,.11,.2]]],nose:[[0,.05],[.2,.01],[.5,0],[.85,.005],[1,.05]],tail:[[0,.12],[.25,.04],[.45,0],[.8,.06],[1,.15]],front:[.6,.14,5.5],back:[.75,.24,3.4],lk:3,cab:{top:[[1.66,1.06],[1.9,1.24],[2.2,1.44],[2.5,1.57],[2.85,1.635],[3.3,1.646],[3.8,1.625],[4.2,1.54],[4.55,1.38],[4.85,1.19],[4.98,1.1]],peak:3.2,w:[[1.6,.85],[2.4,.885],[3.8,.885],[4.6,.83],[5,.76]],tum:[[1.6,.36],[2.8,.33],[4.6,.45]],bf:.22,br:.26,crown:.055,r:.1},draw(i,t){i.arch(.87,.392,.425),i.arch(4.422,.396,.43),ws(i,.66,1.75,.965,Rn),Vt(i,{dlo:[[2.05,1.135],[2.36,1.39],[2.62,1.51],[3.1,1.555],[3.55,1.55],[3.86,1.49],[4,1.38],[4.02,1.16],[3,1.14]],r:.045,old:[[0,1.1],[.78,1.1],[.8,1.15],[.655,1.47],[.56,1.54],[0,1.595]],orqa:[[0,1.2],[.56,1.2],[.58,1.24],[.5,1.47],[.42,1.505],[0,1.53]],ust:[[[2.98,1.13],[2.98,1.56],.06,"chrome"]],xrom:"chrome"}),i.line("side",[[1.88,1.07],[1.83,.8],[1.83,.42],[1.9,.32],[2.8,.32],[2.95,.34],[2.965,1.12]],.007,"gap",{smooth:5}),i.line("side",[[2.985,.33],[3.78,.33],[3.9,.46],[4,.7],[4.1,.95],[4.12,1.13]],.007,"gap",{smooth:5}),i.line("side",[[2.72,.93],[2.9,.93]],.026,"chrome",{up:.02}),i.line("side",[[3.05,.93],[3.23,.93]],.026,"chrome",{up:.02}),i.line("side",[[1.34,.335],[3.92,.335]],.02,"chrome",{up:.006}),i.line("side",[[.45,.965],[1.6,1.01],[3,1.02],[4.6,.985],[5.4,.87]],.005,"chrome",{up:.002,smooth:6});let e=[[0,.43],[.285,.43],[.285,.985],[0,1.005]];i.paint("front",e,"mesh",{in:.05}),t.set(...w.chrome),j(t,()=>{t.box(.034,.6,.1,.3,.42,.035);for(let n=0;n<9;n+=1)t.box(.009,.54,.012,.016+n*.031,.44,0)}),t.box(.634,.03,.1,0,1,.035),t.box(.634,.022,.1,0,.405,.035),t.sphere(.018,0,1.055,.06,8,6,{sy:2}),t.beam([0,1.06,.06],[.06,1.1,.12],.008,.02),t.beam([0,1.06,.06],[-.06,1.1,.12],.008,.02),i.paint("front",[[.42,.7],[.83,.715],[.87,.84],[.44,.84]],"lamp",{r:.02,s:[0,.5]}),i.line("front",[[.44,.72],[.82,.735],[.85,.822],[.46,.822]],.012,"drl",{closed:!0});for(let n of[.56,.72])i.paint("front",$(n,.775,.028,14),"led");i.paint("front",[[.4,.29],[.86,.3],[.88,.42],[.4,.42]],"mesh",{in:.04,r:.02}),i.line("front",[[.4,.36],[.88,.365]],.014,"chrome",{up:.008}),i.line("front",[[0,.275],[.5,.27],[.88,.285]],.02,"chrome",{up:.012}),i.paint("front",[[0,.29],[.32,.29],[.32,.385],[0,.385]],"mesh",{in:.03,r:.01}),i.paint("rear",[[.66,.6],[.79,.6],[.8,.84],[.68,.85]],"redg",{r:.02}),i.line("rear",[[.7,.63],[.765,.63],[.775,.81],[.71,.815]],.016,"red",{closed:!0}),i.line("rear",[[.6,.92],[.61,.55],[0,.53]],.006,"gap"),i.line("rear",[[0,.5],[.7,.5],[.86,.48]],.016,"chrome",{up:.008}),i.paint("rear",[[.36,.37],[.7,.37],[.7,.43],[.36,.43]],"chrome",{r:.02}),i.paint("rear",[[.38,.383],[.68,.383],[.68,.418],[.38,.418]],"gap",{r:.01}),i.line("rear",[[0,.82],[.22,.82]],.03,"chrome",{up:.01}),ft(t,1.05,2.22,1.18,.21,{h:.15,col:Rn}),i.floor(.21)},plate:[[.34,0],[.66,5.76]]};q.tesla={L:4.97,W:1.964,H:1.445,wz:[.94,3.9],color:"#e5e7eb",wheel:[{R:.352,w:.255,rim:.266},{R:.352,w:.285,rim:.266}],rim:{kind:"V",n:5,wa:.24,wb:.12,out:.62,col:["#4b4f57",0,.3,.85,0],cal:"#c4161c",deep:.04},bot:[[0,.2],[.5,.17],[4,.18],[4.97,.33]],sh:[[0,.52],[.08,.63],[.3,.755],[.7,.85],[1.1,.9],[1.6,.93],[2.6,.965],[3.5,1],[4,1.02],[4.5,1.01],[4.85,.985],[4.97,.93]],top:[[0,.52],[.08,.63],[.3,.77],[.7,.885],[1.1,.945],[1.6,.98],[4.2,1.06],[4.6,1.04],[4.88,1.01],[4.97,.93]],w:[[0,.8],[.4,.9],[.94,.955],[1.7,.945],[2.8,.945],[3.9,.982],[4.5,.955],[4.97,.86]],sec:[[0,[.06,.02,0,.02,.08,.13,.2]],[.94,[.06,.02,0,0,.035,.08,.17]],[1.9,[.05,.025,.012,0,.012,.04,.085]],[3.2,[.05,.025,.012,0,.02,.05,.1]],[3.95,[.06,.02,0,0,.03,.08,.17]],[4.97,[.09,.03,0,0,.04,.09,.17]]],nose:[[0,.06],[.25,.01],[.5,0],[.75,.03],[1,.12]],tail:[[0,.17],[.3,.05],[.6,0],[.85,.02],[1,.06]],front:[.75,.24,3.4],back:[.65,.17,4],lk:2.6,cab:{top:[[1.3,.9],[1.6,1.08],[1.95,1.26],[2.3,1.385],[2.65,1.438],[2.9,1.445],[3.3,1.41],[3.7,1.315],[4.1,1.175],[4.45,1.045],[4.55,1]],peak:2.85,w:[[1.3,.81],[2.2,.845],[3.2,.83],[4,.77],[4.55,.68]],tum:[[1.3,.5],[2.6,.46],[4,.56]],bf:.32,br:.28,crown:.05,r:.09},draw(i,t){i.arch(.94,.352,.387),i.arch(3.9,.352,.392),i.paint("top",[[0,2.05],[.52,2.2],[.55,3],[.47,3.45],[0,3.55]],"gloss",{on:"c"}),Vt(i,{dlo:[[1.72,.985],[2.05,1.18],[2.38,1.315],[2.8,1.362],[3.2,1.335],[3.6,1.235],[3.98,1.08],[3.9,1.03],[2.8,1]],old:[[0,.97],[.74,.97],[.765,1.02],[.6,1.27],[.5,1.34],[0,1.39]],orqa:[[0,1.075],[.62,1.075],[.64,1.1],[.545,1.3],[.45,1.335],[0,1.36]],ust:[[[2.72,.98],[2.74,1.38],.06]],xrom:"gloss"}),i.line("side",[[1.62,.92],[1.57,.7],[1.58,.4],[1.65,.28],[2.55,.28],[2.7,.3],[2.715,.98]],.006,"gap",{smooth:5}),i.line("side",[[2.735,.29],[3.32,.29],[3.45,.42],[3.55,.65],[3.72,.86],[3.8,1.03]],.006,"gap",{smooth:5}),i.line("side",[[2.5,.855],[2.67,.86]],.02,"chrome"),i.line("side",[[3.5,.875],[3.67,.88]],.02,"chrome"),i.line("side",[[1.33,.24],[3.52,.24]],.03,"gloss"),i.line("top",[[0,.16],[.42,.22],[.62,.45],[.7,.9],[.73,1.4]],.006,"gap",{smooth:5,on:"k"}),i.paint("front",[[.5,.615],[.6,.575],[.86,.645],[.885,.745],[.76,.725],[.56,.665]],"lamp",{r:.02,s:[0,.7]}),i.line("front",[[.545,.625],[.66,.668],[.8,.712],[.862,.728]],.012,"drl");for(let[e,n]of[[.655,.632],[.755,.665]])i.paint("front",$(e,n,.025,14),"led");i.line("front",[[0,.545],[.16,.545],[.2,.53]],.03,"gloss",{up:.004}),i.paint("front",[[0,.23],[.58,.23],[.66,.33],[0,.345]],"mesh",{in:.04,r:.02}),i.paint("front",[[.7,.29],[.83,.32],[.85,.43],[.76,.4]],"gloss",{r:.02}),t.set(...w.chrome),t.cylZ(.03,.012,16,0,.6,.09),i.paint("rear",[[.3,.845],[.62,.8],[.97,.79],[.97,.9],[.86,.935],[.52,.905],[.3,.885]],"redg",{r:.02,s:[4.62,4.97]}),i.line("rear",[[.5,.885],[.7,.9],[.82,.902],[.855,.86],[.82,.82],[.64,.822]],.017,"red",{smooth:3}),i.line("rear",[[0,.865],[.4,.867]],.028,"chrome",{up:.008}),i.paint("rear",[[0,.3],[.72,.32],[.66,.45],[0,.46]],"gloss",{r:.02}),Gt(t,[.12,.3,.48],4.83,.29,.11,.2),i.line("rear",[[.34,1],[.42,.75],[.44,.6],[0,.58]],.006,"gap"),i.line("rear",[[0,1.005],[.5,1],[.72,.965]],.022,"carbon",{up:.018}),ft(t,1.03,1.86,1.02,.19),i.floor(.17)},plate:[[.4,.01],[.68,4.95]]};q.mercedes={L:4.87,Lb:4.62,W:1.94,H:1.97,wz:[.86,3.75],color:"#111827",wheel:[{R:.398,w:.285,rim:.285},{R:.398,w:.285,rim:.285}],rim:{kind:"twin",n:5,wa:.26,wb:.17,in:.22,out:.5,col:"satin",side:"gloss",cal:"#c4161c",deep:.05},bot:[[0,.42],[.4,.38],[3.9,.4],[4.62,.5]],sh:[[0,1.08],[.1,1.13],[.6,1.155],[1.5,1.175],[4.62,1.19]],top:[[0,1.08],[.1,1.14],[.6,1.165],[1.5,1.185],[4.62,1.2]],w:[[0,.84],[.15,.865],[1.5,.875],[4.4,.875],[4.62,.86]],vk:[0,.06,.3,.6,.92,.97,1],sec:[[0,[.03,.01,0,0,.012,.03,.065]],[4.62,[.03,.01,0,0,.012,.025,.055]]],nose:[[0,.08],[.3,.06],[.5,.13],[.9,.13],[1,.17]],tail:[[0,.06],[.3,.02],[1,.02]],front:[.5,.02,14],back:[.4,.01,16],lk:8,nf:22,lid:(i,t,e)=>t<1.5&&t>.2?.022*(i/e<.62?1:0)*X(1,(t-.2)*6):0,cab:{top:[[1.44,1.13],[1.5,1.22],[1.6,1.48],[1.72,1.8],[1.8,1.9],[1.95,1.948],[2.4,1.965],[4.2,1.965],[4.42,1.94],[4.51,1.84],[4.55,1.5],[4.58,1.13]],peak:3,w:[[1.4,.845],[4.58,.845]],tum:.085,bf:.035,br:.03,crown:.035,r:.05,sq:4,curv:.02},draw(i,t){i.arch(.86,.398,.45,[.085,"body",.055]),i.arch(3.75,.398,.45,[.085,"body",.055]),Vt(i,{r:.035,dlo:[[1.76,1.25],[1.9,1.78],[2,1.81],[4.32,1.81],[4.34,1.25]],old:[[0,1.27],[.735,1.27],[.7,1.8],[.66,1.83],[0,1.845]],olds:2.3,orqa:[[0,1.33],[.62,1.33],[.6,1.77],[0,1.78]],ust:[[[2.72,1.24],[2.72,1.82],.09,"body"],[[3.62,1.24],[3.62,1.82],.08,"body"],[[1.76,1.235],[4.36,1.235],.02,"dark"]]}),i.line("side",[[1.58,1.895],[4.5,1.895]],.022,"dark",{on:"c",up:.022}),i.line("side",[[1.68,1.21],[1.66,.47],[2.7,.47],[2.71,1.21]],.009,"gap"),i.line("side",[[2.73,1.21],[2.73,.47],[3.24,.47],[3.33,.72],[3.55,.9],[3.62,1.21]],.009,"gap");for(let[e,n]of[[.62,1.64],[1.7,2.68],[2.76,3.4],[4.12,4.56]])i.line("side",[[e,.955],[n,.955]],.075,"plastic",{up:.018}),i.line("side",[[e+.01,.955],[n-.01,.955]],.018,"chrome",{up:.026,off:.004});for(let[e,n]of[[1.68,1.1],[1.68,.72],[2.72,1.1],[2.72,.72]])i.line("side",[[e,n-.05],[e,n+.05]],.035,"dark",{up:.016});for(let e of[2.5,3.42])i.line("side",[[e,1.085],[e+.14,1.085]],.03,"dark",{up:.035});i.line("side",[[1.34,.43],[3.28,.43]],.09,"plastic",{up:.06}),j(t,()=>{t.set(...w.chrome);for(let e of[2.62,2.8])t.cylX(.036,.16,14,.9,.36,e)}),i.line("top",[[.56,.18],[.56,1.44]],.009,"gap",{on:"k"}),j(t,()=>{t.set(...w.amber),t.box(.12,.055,.22,.74,1.14,.4,{tx:.8,tz:.8}),t.set(...w.dark),t.box(.14,.02,.25,.74,1.13,.4)}),i.paint("front",[[0,.8],[.4,.8],[.42,.86],[.42,1.04],[.39,1.075],[0,1.075]],"mesh",{in:.04});for(let e=0;e<8;e+=1)i.line("front",[[.026+e*.05,.815],[.026+e*.05,1.06]],.016,"chrome",{up:.02,off:.02});i.line("front",[[0,.8],[.4,.8],[.42,.86],[.42,1.04],[.39,1.075],[0,1.075]],.018,"gloss",{up:.012}),t.set(...w.chrome),t.push(0,.94,.1),t.ring(.095,.009,28,6);for(let e of[st/2,st*7/6,-st/6])t.beam([0,0,0],[J(e)*.092,Q(e)*.092,0],.014,.012);t.pop(),i.paint("front",$(.645,.93,.128,32),"gloss"),i.paint("front",$(.645,.93,.108,30),"lens"),i.line("front",$(.645,.93,.102,30),.016,"drl",{closed:!0}),i.paint("front",$(.645,.93,.05,20),"led"),i.line("front",[[.55,.93],[.74,.93]],.012,"dark"),i.paint("front",[[0,.46],[.42,.46],[.42,.64],[0,.64]],"mesh",{in:.05,r:.02}),i.paint("front",[[.5,.47],[.78,.49],[.8,.66],[.52,.66]],"mesh",{in:.05,r:.03}),i.line("front",[[0,.55],[.42,.55]],.02,"satin",{up:.01}),i.line("front",[[.52,.565],[.79,.575]],.018,"satin",{up:.01}),i.line("front",[[0,.44],[.8,.45]],.03,"satin",{up:.012}),i.line("rear",[[.68,1.9],[.7,.62],[0,.62]],.009,"gap"),i.paint("rear",[[.62,.6],[.84,.6],[.84,.72],[.62,.72]],"redg",{r:.015}),i.line("rear",[[.64,.685],[.82,.685]],.026,"red"),i.line("rear",[[.64,.63],[.82,.63]],.02,"amber"),i.line("rear",[[0,.54],[.86,.54]],.1,"body",{up:.045}),t.set(...w.gloss),t.cylZ(.405,.19,40,0,1.02,4.7),t.set(...w.body),t.cylZ(.33,.2,40,0,1.02,4.705),t.set(...w.chrome),t.push(0,1.02,4.8),t.ring(.392,.016,44,6),t.ring(.07,.007,24,5,0,0,.008);for(let e of[st/2,st*7/6,-st/6])t.beam([0,0,.008],[J(e)*.068,Q(e)*.068,.008],.01,.008);t.pop(),ft(t,1.02,1.8,1.3,.22,{h:.22,d:.13}),i.floor(.38)},plate:[[.7,.06],[.56,4.69]]};q.range={L:5.05,W:2,H:1.87,wz:[.88,3.877],color:"#14532d",wheel:[{R:.402,w:.285,rim:.292},{R:.402,w:.285,rim:.292}],rim:{kind:"twin",n:5,wa:.3,wb:.2,in:.24,out:.56,col:"satin",side:"gloss",cal:"#101114",deep:.03},bot:[[0,.33],[.4,.27],[4.1,.28],[5.05,.44]],sh:[[0,.78],[.05,.93],[.2,1.03],[.6,1.09],[1.2,1.125],[1.7,1.145],[3,1.165],[4.4,1.18],[4.95,1.18],[5.05,1.13]],top:[[0,.78],[.05,.97],[.2,1.075],[.6,1.13],[1.2,1.165],[1.7,1.19],[5,1.2],[5.05,1.13]],w:[[0,.9],[.4,.965],[.9,.985],[2,.985],[3.9,1],[4.6,.975],[5.05,.88]],sec:[[0,[.03,.01,0,0,.02,.05,.11]],[.9,[.05,.015,0,0,.015,.045,.11]],[2,[.05,.02,.005,0,.012,.03,.075]],[3.9,[.05,.015,0,0,.012,.03,.08]],[5.05,[.05,.02,0,0,.02,.04,.09]]],nose:[[0,.08],[.2,.02],[.5,0],[.85,.01],[1,.07]],tail:[[0,.16],[.25,.04],[.5,.01],[1,.04]],front:[.65,.16,5],back:[.6,.14,4.5],lk:4,cab:{top:[[1.4,1.13],[1.62,1.27],[1.92,1.49],[2.2,1.69],[2.42,1.8],[2.7,1.85],[3.1,1.87],[3.8,1.86],[4.4,1.82],[4.68,1.77],[4.78,1.68],[4.9,1.42],[4.97,1.14]],peak:3.1,w:[[1.4,.85],[2.4,.885],[4.2,.875],[4.7,.845],[4.97,.7]],tum:[[1.4,.24],[4.2,.23],[5,.26]],bf:.22,br:.2,crown:.05,r:.075,curv:.08},draw(i,t){i.arch(.88,.402,.432),i.arch(3.877,.402,.432),i.where((e,n)=>n[1]-.62,"gloss",{on:"c"}),i.where(e=>X(e[2]-4.45,e[1]-1.21),"gloss",{on:"c"}),Vt(i,{r:.02,dlo:[[1.86,1.225],[2.22,1.5],[2.52,1.7],[2.75,1.745],[4.55,1.715],[4.78,1.6],[4.88,1.24]],old:[[0,1.17],[.79,1.17],[.82,1.24],[.71,1.66],[.64,1.735],[0,1.79]],orqa:[[0,1.255],[.735,1.255],[.7,1.6],[.64,1.655],[0,1.69]],ust:[[[2.92,1.21],[2.93,1.75],.1],[[3.93,1.21],[3.86,1.74],.08]],xrom:"gloss"}),i.line("side",[[1.78,1.14],[1.74,.9],[1.76,.45],[2.9,.43],[2.92,1.2]],.007,"gap"),i.line("side",[[2.94,.43],[3.36,.43],[3.45,.62],[3.62,.84],[3.86,.98],[3.92,1.2]],.007,"gap",{smooth:4}),i.line("side",[[2.62,1.055],[2.84,1.058]],.026,"gloss"),i.line("side",[[3.62,1.065],[3.84,1.068]],.026,"gloss"),i.line("side",[[1.66,.52],[1.66,1.06]],.05,"gloss",{up:.006}),i.line("side",[[1.36,.37],[3.42,.37]],.05,"gloss",{up:.012}),i.line("side",[[1.4,.47],[3.3,.47]],.006,"chrome"),i.line("side",[[.2,1],[.45,1.04],[1.2,1.07],[1.76,1.09]],.007,"gap",{on:"k",smooth:4}),i.paint("front",[[0,.8],[.47,.8],[.5,.86],[.49,.93],[0,.95]],"mesh",{in:.02,r:.015});for(let e of[.835,.875,.915])i.line("front",[[0,e],[.485,e-.004]],.01,"satin",{up:.006});i.paint("front",[[.53,.8],[.86,.815],[.96,.86],[.96,.935],[.8,.95],[.54,.94]],"lamp",{r:.02,s:[0,.52]}),i.line("front",[[.56,.925],[.84,.935],[.91,.9]],.012,"drl");for(let e of[.6,.69,.78])i.paint("front",vt([[e-.03,.845],[e+.03,.845],[e+.03,.895],[e-.03,.895]],.012),"led");i.paint("front",[[0,.4],[.62,.4],[.7,.52],[.6,.6],[0,.6]],"mesh",{in:.05,r:.025}),i.line("front",[[0,.5],[.68,.505]],.022,"body",{up:.02}),i.line("front",[[0,.375],[.6,.375],[.84,.42]],.03,"satin",{up:.012}),i.line("front",[[.22,.99],[0,.995]],.022,"satin",{up:.004}),i.paint("rear",[[0,.92],[.9,.92],[.9,.985],[0,.995]],"gloss",{r:.01}),i.paint("rear",[[.8,.72],[.875,.72],[.875,1],[.8,1]],"gloss",{r:.015}),i.line("rear",[[.835,.74],[.835,.97]],.028,"red"),i.line("rear",[[.3,.955],[.8,.955]],.012,"redl"),i.line("rear",[[.18,.955],[0,.955]],.018,"satin"),i.paint("rear",[[0,.46],[.8,.46],[.86,.56],[0,.56]],"gloss",{r:.02}),i.line("rear",[[.76,1.18],[.78,.6],[0,.6]],.007,"gap"),i.line("rear",[[0,1.725],[.6,1.7]],.02,"red",{on:"c"}),t.set(...w.gloss),t.box(1.26,.045,.26,0,1.735,4.66,{tz:.9}),ft(t,1.07,2.06,1.285,.23,{h:.19,d:.15,col:"gloss"}),i.floor(.28)},plate:[[.66,0],[.74,5.05]]};q.rolls={L:5.34,W:2,H:1.835,wz:[.9,4.195],color:"#1e1b4b",wheel:[{R:.404,w:.275,rim:.29},{R:.408,w:.305,rim:.29}],rim:{kind:"twin",n:7,wa:.24,wb:.16,in:.24,out:.46,col:["#c3c9d2",0,.14,.95,0],cal:"#8d949f",deep:.03,cap:"chrome"},bot:[[0,.32],[.4,.27],[4.4,.28],[5.34,.42]],sh:[[0,.82],[.05,1],[.15,1.08],[.5,1.13],[1.1,1.17],[1.7,1.185],[4.4,1.18],[5,1.14],[5.25,1.1],[5.34,1.02]],top:[[0,.82],[.05,1.06],[.15,1.14],[.5,1.19],[1.1,1.22],[1.7,1.235],[5,1.17],[5.25,1.13],[5.34,1.02]],w:[[0,.9],[.35,.96],[.9,.98],[2,.985],[4.2,1],[4.8,.97],[5.34,.86]],sec:[[0,[.03,.01,0,0,.015,.045,.1]],[.9,[.05,.015,0,0,.02,.05,.12]],[2,[.05,.02,.005,0,.012,.035,.08]],[4.2,[.05,.015,0,0,.02,.045,.1]],[5.34,[.06,.02,0,0,.03,.07,.14]]],nose:[[0,.05],[.2,.01],[.5,0],[.85,.005],[1,.05]],tail:[[0,.14],[.25,.04],[.5,0],[.85,.02],[1,.08]],front:[.6,.12,6],back:[.65,.17,4.2],lk:3.4,cab:{top:[[1.56,1.16],[1.8,1.34],[2.06,1.53],[2.34,1.7],[2.6,1.79],[2.95,1.83],[3.4,1.835],[4.1,1.8],[4.45,1.73],[4.66,1.6],[4.86,1.36],[5,1.14]],peak:3.3,w:[[1.5,.86],[2.4,.885],[4.2,.875],[5,.8]],tum:[[1.5,.28],[4.2,.26],[5,.3]],bf:.2,br:.16,crown:.055,r:.09,curv:.08},draw(i,t){i.arch(.9,.404,.438),i.arch(4.195,.408,.444),ws(i,.66,1.64,1.075,Rn),Vt(i,{r:.035,dlo:[[1.98,1.245],[2.3,1.5],[2.58,1.67],[2.9,1.715],[4.1,1.695],[4.36,1.6],[4.46,1.42],[4.42,1.25]],old:[[0,1.21],[.79,1.21],[.815,1.27],[.695,1.63],[.61,1.71],[0,1.765]],orqa:[[0,1.27],[.66,1.27],[.62,1.56],[.53,1.64],[0,1.67]],ust:[[[2.98,1.24],[2.98,1.72],.055,"chrome"],[[4.02,1.25],[3.96,1.7],.045,"chrome"]],xrom:"chrome"}),i.line("side",[[1.86,1.17],[1.82,.8],[1.84,.45],[2.94,.43],[2.965,1.23]],.007,"gap"),i.line("side",[[2.985,.43],[3.62,.43],[3.72,.62],[3.88,.88],[4.02,1.06],[4.06,1.24]],.007,"gap",{smooth:4}),i.line("side",[[2.72,1.06],[2.9,1.06]],.026,"chrome",{up:.02}),i.line("side",[[3.05,1.06],[3.23,1.06]],.026,"chrome",{up:.02}),i.line("side",[[1.4,.4],[3.7,.4]],.02,"chrome",{up:.008}),i.line("side",[[.45,1.08],[1.6,1.125],[3.4,1.135],[4.6,1.11],[5.1,1.03]],.005,"chrome",{up:.002,smooth:5});let e=[[0,.52],[.295,.52],[.295,1.075],[0,1.09]];i.paint("front",e,"mesh",{in:.05}),t.set(...w.chrome),j(t,()=>{t.box(.036,.6,.1,.31,.5,.035);for(let n=0;n<9;n+=1)t.box(.009,.54,.012,.017+n*.032,.53,0)}),t.box(.656,.032,.1,0,1.085,.035),t.box(.656,.024,.1,0,.49,.035),t.sphere(.018,0,1.15,.07,8,6,{sy:2}),t.beam([0,1.155,.07],[.06,1.195,.13],.008,.02),t.beam([0,1.155,.07],[-.06,1.195,.13],.008,.02),i.paint("front",[[.44,.8],[.84,.81],[.87,.94],[.45,.94]],"lamp",{r:.02,s:[0,.5]}),i.line("front",[[.46,.82],[.825,.83],[.85,.922],[.475,.922]],.012,"drl",{closed:!0});for(let n of[.57,.73])i.paint("front",$(n,.873,.03,14),"led");i.paint("front",[[.42,.4],[.84,.41],[.87,.54],[.44,.53]],"mesh",{in:.05,r:.02}),i.line("front",[[.42,.465],[.86,.47]],.014,"chrome",{up:.01}),i.paint("front",[[0,.38],[.34,.38],[.34,.465],[0,.465]],"mesh",{in:.04,r:.015}),i.line("front",[[0,.36],[.5,.36],[.86,.385]],.022,"chrome",{up:.012}),i.paint("rear",[[.68,.74],[.8,.74],[.8,1],[.69,1]],"redg",{r:.02}),i.line("rear",[[.71,.77],[.77,.77],[.77,.97],[.715,.97]],.016,"red",{closed:!0}),i.line("rear",[[.62,1.12],[.63,.64],[0,.62]],.007,"gap"),i.line("rear",[[0,.585],[.6,.585],[.84,.56]],.016,"chrome",{up:.008}),i.paint("rear",[[.42,.45],[.74,.455],[.74,.52],[.42,.515]],"chrome",{r:.02}),i.paint("rear",[[.44,.463],[.72,.468],[.72,.508],[.44,.503]],"gap",{r:.012}),i.line("rear",[[0,.96],[.24,.96]],.03,"chrome",{up:.012}),ft(t,1.07,2.18,1.3,.23,{h:.17,col:Rn}),i.floor(.28)},plate:[[.45,0],[.76,5.33]]};q.jiguli={L:4.166,W:1.611,H:1.44,wz:[.66,3.084],color:"#16a34a",wheel:[{R:.292,w:.175,rim:.178},{R:.292,w:.175,rim:.178}],rim:{kind:"cover",n:10,col:["#aab0b9",0,.3,.8,0],cap:"chrome",brake:0,lipCol:"chrome"},bot:[[0,.36],[.3,.3],[.9,.24],[3,.24],[3.8,.32],[4.166,.42]],sh:[[0,.82],[.08,.85],[.6,.875],[1.4,.895],[3,.9],[4,.885],[4.166,.85]],top:[[0,.82],[.08,.865],[.6,.905],[1.4,.935],[3,.945],[3.5,.935],[4.05,.915],[4.166,.85]],w:[[0,.765],[.5,.785],[2,.795],[3.4,.785],[4.166,.75]],vk:[0,.12,.34,.6,.76,.92,1],hard:[4],sec:[[0,[.06,.02,0,0,.004,.022,.05]],[2,[.075,.035,.01,0,0,.026,.05]],[4.166,[.06,.02,0,0,.004,.022,.05]]],nose:[[0,.1],[.3,.05],[.55,.02],[.9,.005],[1,.04]],tail:[[0,.1],[.3,.04],[.6,.01],[.9,0],[1,.04]],front:[.42,.03,9],back:[.42,.03,9],lk:6,lid:(i,t,e)=>t>.1&&t<1.35?.016*Ii(i/e,0,.55):0,cab:{top:[[1.3,.9],[1.36,.945],[1.52,1.1],[1.72,1.3],[1.83,1.385],[1.98,1.425],[2.3,1.44],[2.7,1.425],[2.86,1.39],[2.97,1.3],[3.12,1.1],[3.26,.92]],peak:2.3,w:[[1.3,.7],[1.9,.715],[2.8,.71],[3.26,.67]],tum:[[1.3,.2],[2.8,.2],[3.26,.24]],bf:.1,br:.1,crown:.045,r:.055,sq:3,curv:.05},draw(i,t){i.arch(.66,.292,.325,null,{flat:.6}),i.arch(3.084,.292,.318,null,{flat:.8}),Vt(i,{r:.022,dlo:[[1.63,.955],[1.79,1.15],[1.95,1.315],[2.1,1.35],[2.68,1.345],[2.84,1.3],[3.02,.965]],old:[[0,.945],[.615,.945],[.645,.98],[.575,1.32],[.53,1.36],[0,1.385]],orqa:[[0,.985],[.565,.985],[.59,1.01],[.52,1.31],[.48,1.345],[0,1.37]],ust:[[[2.3,.945],[2.31,1.37],.065,"body"],[[2.79,.955],[2.7,1.36],.03,"body"],[[1.86,.955],[1.86,1.24],.014,"chrome"]],xrom:"chrome"}),i.line("front",[[0,.945],[.615,.945],[.645,.98],[.575,1.32],[.53,1.36],[0,1.385]],.014,"chrome",{on:"c",up:.004}),i.line("side",[[1.5,.91],[1.45,.7],[1.46,.33],[2.28,.33],[2.29,.93]],.007,"gap"),i.line("side",[[2.31,.33],[2.66,.33],[2.74,.48],[2.9,.62],[3,.66],[3.06,.93]],.007,"gap"),Ft(i,2.07,.79,"chrome",.13),Ft(i,2.85,.79,"chrome",.13),i.line("side",[[.1,.668],[4.08,.668]],.018,"chrome",{up:.008}),i.line("side",[[1.05,.285],[2.72,.285]],.02,"chrome",{up:.005}),i.line("top",[[0,.1],[.62,.11],[.66,.2],[.68,1.28]],.007,"gap",{on:"k"}),i.line("rear",[[.6,.91],[.6,.885]],.007,"gap"),i.line("top",[[.62,4.06],[.62,3.34]],.007,"gap",{on:"k"});let e=[[0,.515],[.7,.515],[.715,.53],[.715,.745],[.7,.76],[0,.76]];i.paint("front",e,"dark",{in:.012});for(let n=0;n<9;n+=1)i.line("front",[[0,.54+n*.025],[.33,.54+n*.025]],.009,"satin",{up:.012});for(let n=0;n<8;n+=1)i.line("front",[[.02+n*.042,.525],[.02+n*.042,.75]],.006,"dark",{up:.016});i.line("front",e,.018,"chrome",{up:.012}),i.line("front",[[.345,.52],[.345,.755]],.014,"chrome",{up:.012}),j(t,()=>{for(let[n,s]of[[.445,.08],[.615,.08]]){t.set(...w.chrome),t.cylZ(s+.012,.05,30,n,.638,.012),t.set(...w.lens),t.cylZ(s,.056,30,n,.638,.01),t.set(...w.bulb),t.cylZ(s*.45,.06,18,n,.638,.009),t.set(...w.lens);for(let r of[-.6,-.2,.2,.6])t.box(.004,s*1.5,.004,n+r*s,.638-s*.75,-.021)}}),i.paint("front",[[.4,.465],[.56,.465],[.56,.505],[.4,.505]],"amber",{r:.008}),i.paint("front",[[.57,.465],[.68,.465],[.68,.505],[.57,.505]],"white",{r:.008}),i.line("front",[[0,.805],[.12,.805]],.022,"chrome",{up:.01}),bs(t,.02,.385,.8,.125,"chrome"),bs(t,4.146,.4,.79,.125,"chrome",!0),j(t,()=>{t.set(...w.rubber),t.box(.045,.13,.03,.34,.355,-.075),t.box(.045,.13,.03,.4,.37,4.24)}),i.paint("rear",[[.36,.56],[.735,.56],[.735,.735],[.36,.735]],"chrome",{r:.012}),i.paint("rear",[[.375,.575],[.49,.575],[.49,.72],[.375,.72]],"white",{r:.006}),i.paint("rear",[[.495,.575],[.625,.575],[.625,.72],[.495,.72]],"redl",{r:.006}),i.line("rear",[[.51,.648],[.61,.648]],.09,"red"),i.paint("rear",[[.63,.575],[.722,.575],[.722,.72],[.63,.72]],"amber",{r:.006}),i.line("rear",[[0,.755],[.35,.755]],.016,"chrome",{up:.006}),i.line("rear",[[0,.545],[.35,.545]],.012,"chrome",{up:.006}),de(t,[[.42,.33]],4.17,.022,"steel",.5),ft(t,.86,1.62,1.02,.15,{h:.1,d:.08,col:"chrome",leg:"chrome"}),i.floor(.22)},plate:[[.33,-.06],[.66,4.17]]};q.damas={L:3.485,W:1.4,H:1.905,wz:[.6,2.44],color:"#38bdf8",wheel:[{R:.277,w:.165,rim:.16},{R:.277,w:.165,rim:.16}],rim:{kind:"cover",n:9,col:["#a7adb6",0,.35,.75,0],cap:"dark",brake:0},bot:[[0,.3],[.2,.26],[3.2,.28],[3.485,.33]],sh:[[0,.92],[.05,.97],[.2,1],[3.4,1.02],[3.485,1]],top:[[0,.92],[.05,.985],[.2,1.03],[3.4,1.04],[3.485,1]],w:[[0,.665],[.4,.69],[3,.7],[3.485,.675]],vk:[0,.12,.35,.62,.72,.92,1],hard:[4],sec:[[0,[.03,.008,0,0,.004,.014,.03]],[3.485,[.03,.008,0,0,.004,.014,.03]]],nose:[[0,.02],[.2,0],[.5,.005],[.8,.03],[1,.07]],tail:[[0,.03],[.2,.01],[.9,0],[1,.01]],front:[.38,.06,5.5],back:[.3,.03,9],lk:6,ns:34,cab:{top:[[.07,.97],[.14,1.04],[.28,1.26],[.44,1.52],[.56,1.7],[.68,1.8],[.9,1.865],[1.4,1.9],[2.4,1.905],[3.1,1.89],[3.32,1.85],[3.41,1.74],[3.45,1.4],[3.47,.99]],peak:2,w:[[.07,.62],[.5,.675],[3.2,.685],[3.47,.655]],tum:[[0,.085],[3.4,.08]],bf:.14,br:.05,crown:.055,r:.075,sq:3,curv:.03},draw(i,t){i.arch(.6,.277,.325),i.arch(2.44,.277,.325),Vt(i,{r:.035,dlo:[[.4,1.07],[.6,1.4],[.8,1.66],[.92,1.7],[3.18,1.7],[3.26,1.66],[3.29,1.08]],old:[[0,1.05],[.56,1.05],[.585,1.09],[.545,1.62],[.5,1.69],[0,1.72]],olds:1.2,orqa:[[0,1.1],[.52,1.1],[.54,1.13],[.505,1.62],[.46,1.675],[0,1.685]],ust:[[[1.33,1.06],[1.33,1.72],.1,"body"],[[2.27,1.06],[2.27,1.72],.085,"body"],[[.71,1.07],[.72,1.6],.028,"dark"],[[1.8,1.07],[1.8,1.7],.02,"dark"]]}),i.line("side",vt([[.4,1.07],[.6,1.4],[.8,1.66],[.92,1.7],[3.18,1.7],[3.26,1.66],[3.29,1.08]],.035),.018,"rubber",{on:"c",closed:!0,up:.004}),i.line("front",vt([[0,1.05],[.56,1.05],[.585,1.09],[.545,1.62],[.5,1.69],[0,1.72]],[0,.035,.035,.035,.035,0]),.02,"rubber",{on:"c",up:.004}),i.line("side",[[.42,1],[.95,.95],[.98,.4],[1.31,.4],[1.33,1.03]],.007,"gap"),i.line("side",[[1.35,1.03],[1.35,.36],[2.05,.36],[2.13,.6],[2.25,.72],[2.27,1.03]],.007,"gap"),i.line("side",[[1.36,.955],[3.3,.955]],.018,"dark",{up:.003}),i.line("side",[[.12,.74],[3.38,.74]],.03,"dark",{up:.006}),Ft(i,1.12,.86,"dark",.12),Ft(i,1.42,.86,"dark",.12),i.paint("front",[[.36,.665],[.6,.65],[.655,.69],[.645,.84],[.56,.855],[.37,.835]],"lens",{r:.03}),i.paint("front",$(.49,.752,.062,22),"bulb"),i.line("front",vt([[.36,.665],[.6,.65],[.655,.69],[.645,.84],[.56,.855],[.37,.835]],.03),.012,"dark",{closed:!0}),i.paint("front",[[.6,.665],[.655,.69],[.645,.83],[.605,.845]],"amber"),i.paint("front",[[0,.7],[.33,.7],[.34,.72],[.34,.8],[0,.8]],"dark",{r:.012});for(let e of[.725,.75,.775])i.line("front",[[0,e],[.33,e]],.01,"plastic",{up:.008});i.line("front",[[0,.75],[.06,.75]],.035,"chrome",{up:.012}),i.line("front",[[0,.93],[.45,.93]],.012,"gap"),i.paint("front",[[0,.24],[.72,.24],[.72,.575],[0,.575]],"plastic",{min:0,s:[-.1,.3]}),i.line("front",[[0,.555],[.68,.555]],.05,"plastic",{up:.025}),i.paint("front",[[0,.33],[.4,.33],[.4,.41],[0,.41]],"mesh",{r:.01}),i.paint("front",$(.53,.4,.04,16),"lens");for(let e of[1,-1])t.set(...w.dark),t.beam([e*.08,1.055,.13],[e*.08-.34,1.12,.2],.012,.012);i.paint("rear",[[.565,.64],[.655,.64],[.655,.99],[.565,.99]],"redl",{r:.015}),i.line("rear",[[.61,.87],[.61,.97]],.06,"red"),i.paint("rear",[[.572,.735],[.65,.735],[.65,.8],[.572,.8]],"amber"),i.paint("rear",[[.572,.65],[.65,.65],[.65,.715],[.572,.715]],"white"),i.line("rear",[[.54,1.8],[.555,.6],[0,.6]],.008,"gap"),i.paint("rear",[[0,.26],[.72,.26],[.72,.54],[0,.54]],"plastic",{min:0,s:[3.24,3.6]}),i.line("rear",[[0,.515],[.69,.515]],.05,"plastic",{up:.03}),i.line("rear",[[0,.92],[.16,.92]],.03,"dark",{up:.012}),de(t,[[.45,.3]],3.49,.02,"steel",.4),ft(t,.8,.52,1.17,.15,{h:.2,d:.09,col:"dark",leg:"dark"}),i.floor(.24,.8)},plate:[[.5,-.04],[.8,3.485]]};q.kamaz={L:6.7,Lb:2.02,W:2.5,H:2.95,wz:[1.28,4.12,5.44],wx:[1.02,.955,.955],color:"#ea580c",drive:"truck",wheel:[{R:.5,w:.28,rim:.27},{R:.5,w:.58,rim:.27},{R:.5,w:.58,rim:.27}],rim:{kind:"cover",n:10,col:["#c9ced6",0,.5,.3,0],cap:"dark",brake:0},bot:[[0,.62],[.3,.6],[2.02,.74]],sh:[[0,1.62],[.05,1.68],[.3,1.7],[2.02,1.7]],top:[[0,1.62],[.05,1.69],[.3,1.71],[2.02,1.71]],w:[[0,1.1],[.3,1.15],[2.02,1.15]],vk:[0,.1,.34,.62,.8,.95,1],hard:[4],sec:[[0,[.03,.01,0,0,.006,.012,.03]],[2.02,[.03,.01,0,0,.006,.012,.03]]],nose:[[0,.05],[.3,0],[.8,0],[1,.03]],tail:[[0,0],[1,0]],front:[.35,.04,7],back:[.12,0,14],lk:8,ns:26,cab:{top:[[.03,1.66],[.06,1.74],[.13,2],[.24,2.4],[.32,2.56],[.46,2.66],[.9,2.71],[1.6,2.71],[1.88,2.67],[1.95,2.55],[1.98,2.1],[2,1.66]],peak:1.2,w:[[0,1.07],[.3,1.125],[2,1.125]],tum:.075,bf:.07,br:.02,crown:.06,r:.08,sq:4,curv:.03,ns:40},draw(i,t){i.arch(1.28,.52,.6,[.1,"plastic",.05],{flat:.8,in:.5}),Vt(i,{r:.05,dlo:[[.4,1.76],[.56,2.36],[.66,2.44],[1.46,2.44],[1.5,2.38],[1.5,1.76]],old:[[0,1.8],[.98,1.8],[1,1.86],[.94,2.36],[.88,2.44],[0,2.47]],olds:1,ust:[[[.68,1.76],[.68,2.44],.035,"dark"]]}),i.line("front",vt([[0,1.8],[.98,1.8],[1,1.86],[.94,2.36],[.88,2.44],[0,2.47]],[0,.05,.05,.05,.05,0]),.035,"rubber",{on:"c",up:.006}),i.line("front",[[0,1.81],[0,2.46]],.03,"rubber",{on:"c"}),i.line("side",[[.44,1.7],[.44,1.28],[.62,1.14],[.74,.98],[1.52,.98],[1.56,1.1],[1.56,1.7]],.01,"gap"),i.line("side",[[1.56,1.72],[1.56,2.5]],.01,"gap",{on:"c"}),Ft(i,1.34,1.54,"dark",.16),i.line("side",[[.1,1.42],[1.98,1.42]],.012,"gap"),i.paint("front",[[0,1.02],[.62,1.02],[.62,1.4],[0,1.4]],"dark",{r:.03});for(let r=0;r<5;r+=1)i.line("front",[[0,1.07+r*.07],[.6,1.07+r*.07]],.035,"plastic",{up:.02});i.text("front","KAMA\u0417",0,1.53,.105,"chrome",{gap:3.4,wide:1.25}),i.line("front",[[0,1.655],[1,1.655]],.02,"gap"),t.set("#1b1d22",0,.6,.2),t.box(2.42,.36,.22,0,.5,.02,{tx:.99}),t.set(...w.satin),t.box(2.3,.025,.02,0,.84,-.095),j(t,()=>{t.set(...w.dark),t.box(.36,.22,.02,.86,.58,-.095),t.set(...w.lens),t.cylZ(.085,.03,24,.8,.69,-.1),t.cylZ(.06,.03,20,.97,.69,-.1),t.set(...w.bulb),t.cylZ(.045,.036,16,.8,.69,-.1),t.set(...w.amber),t.box(.05,.16,.04,1.18,.6,-.07),t.set(...w.dark),t.box(.3,.05,.3,1,.4,.55),t.box(.26,.04,.26,1.02,.72,.52)}),j(t,()=>{t.set(...w.dark),t.tube([[1.12,2.45,.3],[1.36,2.42,.16],[1.4,2.3,.14],[1.4,1.85,.14],[1.13,1.78,.24]],.014,6),t.box(.2,.42,.07,1.36,1.92,.12),t.set(...w.glass),t.box(.17,.38,.01,1.36,1.94,.16)});for(let r of[1,-1])t.set(...w.dark),t.beam([r*.12,1.74,.035],[r*.12-.52,1.84,.06],.015,.015);t.set(...w.amber);for(let r of[-.18,0,.18])t.box(.1,.035,.05,r,2.73,.45);t.set("#17191e",0,.7,.3),j(t,()=>{t.box(.08,.24,4.7,.42,.66,4.3),t.set(...w.steel),t.cylZ(.3,1,24,.88,.82,2.9),t.set(...w.dark);for(let r of[2.58,3.2])t.cylZ(.306,.05,24,.88,.82,r)}),t.set(...w.gap),t.box(1.6,.24,.24,0,.38,4.12),t.box(1.6,.24,.24,0,.38,5.44),t.box(.9,.7,1.5,0,.62,1.3),t.set(...w.plastic),t.cylX(.05,2,10,0,.5,1.28),j(t,()=>{t.set(...w.plastic),t.push(.96,.5,0),t.pop();for(let[r,a]of[[3.48,4.78],[4.8,6.06]])t.box(.62,.03,a-r,.95,1.06,(r+a)/2);t.box(.62,.3,.03,.95,.78,3.49),t.box(.6,.52,.025,.95,.5,6.1)}),t.set(...w.body);let e=[[2.2,1.42],[2.46,1.14],[6.52,1.14],[6.68,1.42],[6.52,2.42],[2.1,2.42]],n=1.2,s=1.05;j(t,()=>{let r=(a,o)=>[o,e[a][1],e[a][0]];t.set(...w.body),t.quad(r(5,n),r(4,n),r(3,n),r(0,n)),t.quad(r(0,n),r(3,n),r(2,s),r(1,s)),t.set("#8f3507",0,.8,.1),t.quad([n-.05,2.42,2.14],[n-.05,1.3,2.3],[n-.05,1.3,6.5],[n-.05,2.42,6.48]),t.set(...w.body);for(let a of[2.72,3.36,4,4.64,5.28,5.92])t.box(.07,1.02,.09,n+.02,1.38,a),t.beam([n+.02,1.4,a],[s,1.12,a],.09,.06);t.box(.1,.11,4.44,n+.02,2.36,4.31),t.box(.08,.1,4.4,n+.015,1.36,4.42),t.set(...w.redl),t.box(.02,.05,.1,n+.065,1.38,3.05),t.set(...w.amber),t.box(.02,.05,.1,n+.065,1.38,4.4)}),t.set(...w.body),t.quad([-n,2.42,2.1],[n,2.42,2.1],[n,1.42,2.2],[-n,1.42,2.2]),t.quad([-n,1.42,2.2],[n,1.42,2.2],[s,1.14,2.46],[-s,1.14,2.46]),t.quad([s,1.14,2.46],[s,1.14,6.52],[-s,1.14,6.52],[-s,1.14,2.46]),t.quad([n,2.42,6.52],[-n,2.42,6.52],[-n,1.42,6.68],[n,1.42,6.68]),t.quad([n,1.42,6.68],[-n,1.42,6.68],[-s,1.14,6.52],[s,1.14,6.52]);for(let r of[-.8,-.27,.27,.8])t.box(.07,.98,.06,r,1.42,6.66,{sz:-.15});t.box(2.4,.1,.08,0,2.35,6.54),t.box(2.44,.07,1.3,0,2.86,1.62,{sz:-.02}),t.beam([0,2.88,2.18],[0,2.4,2.08],2.36,.06);for(let r of[-.7,0,.7])t.box(.05,.05,1.2,r,2.92,1.6);t.set("#7c2d0a",0,.85,.1),t.quad([-1.1,1.35,2.4],[-1.1,1.35,6.4],[1.1,1.35,6.4],[1.1,1.35,2.4]),t.quad([-1.1,2.4,6.46],[1.1,2.4,6.46],[1.1,1.35,6.5],[-1.1,1.35,6.5]),j(t,()=>{t.set(...w.dark),t.box(.46,.17,.06,.86,.74,6.62),t.set(...w.red),t.box(.13,.1,.02,.98,.775,6.655),t.set(...w.amber),t.box(.11,.1,.02,.84,.775,6.655),t.set(...w.white),t.box(.09,.1,.02,.72,.775,6.655)}),t.set(...w.dark),t.box(2.2,.1,.08,0,.52,6.6)},plate:[[.62,-.09],[.94,6.64]]};q.bus={L:10.5,W:2.5,H:3.06,wz:[2.4,7.6],color:"#facc15",drive:"truck",wheel:[{R:.48,w:.28,rim:.285},{R:.48,w:.32,rim:.285}],rim:{kind:"cover",n:10,col:["#c9ced6",0,.4,.6,0],cap:"dark",brake:0},bot:[[0,.3],[.3,.27],[10.2,.28],[10.5,.36]],sh:[[0,1.05],[10.5,1.05]],top:[[0,1.05],[10.5,1.05]],w:[[0,1.2],[.5,1.245],[10,1.245],[10.5,1.21]],vk:[0,.1,.34,.62,.8,.95,1],sec:[[0,[.03,.008,0,0,0,0,.002]],[10.5,[.03,.008,0,0,0,0,.002]]],nose:[[0,.05],[.2,.01],[.6,0],[1,.02]],tail:[[0,.05],[.2,.01],[1,0]],front:[.55,.1,5.5],back:[.35,.04,9],lk:8,ns:60,cab:{top:[[.02,1],[.03,1.2],[.06,1.9],[.13,2.55],[.22,2.83],[.4,2.97],[.8,3.04],[2,3.06],[9.6,3.06],[10.2,3.02],[10.38,2.9],[10.44,2.5],[10.47,1.6],[10.49,1]],peak:5,w:[[.02,1.18],[.5,1.24],[10,1.24],[10.49,1.19]],tum:.022,bf:.12,br:.05,crown:.1,r:.12,sq:4,curv:.012,ns:74},draw(i,t){i.arch(2.4,.48,.6,null,{flat:.5,in:.5}),i.arch(7.6,.48,.6,null,{flat:.5,in:.5}),i.paint("side",[[.6,1.22],[.66,2.42],[10.12,2.42],[10.12,1.22]],"glass",{r:.1,on:"c",min:.02});for(let e of[1.75,3.3,4.6,5.6,6.9,8.3,9.3])i.line("side",[[e,1.22],[e,2.42]],.05,"dark",{on:"c"});for(let[e,n]of[[1.8,3.25],[4.65,5.55],[6.95,8.25],[8.35,9.25]])i.line("side",[[e,2.12],[n,2.12]],.02,"dark",{on:"c"});i.paint("front",[[0,1.1],[1.1,1.1],[1.15,1.2],[1.13,2.38],[1.05,2.48],[0,2.52]],"glass",{on:"c",r:.08,min:.02,s:[0,1.4]}),i.paint("front",[[0,2.55],[.92,2.52],[.88,2.8],[0,2.84]],"gloss",{on:"c",r:.04,min:.02,s:[0,1.4]}),i.text("front","51",-.56,2.67,.16,["#ffb52e",3.4,.3,0,0]),i.text("front","TOSHKENT",.22,2.67,.115,["#ffb52e",3.4,.3,0,0]),i.line("front",[[0,1.11],[0,2.5]],.018,"dark",{on:"c"});for(let[e,n]of[[.72,1.7],[4.62,5.58],[8.62,9.26]]){i.paint("side",[[e,.42],[n,.42],[n,1.09],[e,1.09]],"glass",{r:.03,on:"k",min:.02});let s=(e+n)/2;i.line("side",[[e,.4],[e,2.42]],.045,"dark",{up:.004}),i.line("side",[[n,.4],[n,2.42]],.045,"dark",{up:.004}),i.line("side",[[s,.4],[s,2.42]],.05,"dark",{up:.004})}i.line("side",[[.4,1.13],[10.2,1.13]],.02,"satin",{up:.004}),i.line("side",[[.2,.36],[1.7,.36]],.03,"gap"),i.paint("side",[[.1,.5],[10.4,.5],[10.4,.62],[.1,.62]],["#1f7a4d",0,.3,.1,0],{on:"k",of:["body"],min:.02});for(let e of[3.35,5.75,6.6,8.45,9.4])i.line("side",[[e,.3],[e,1.1]],.008,"gap");i.paint("front",[[.66,.6],[1.1,.6],[1.19,.7],[1.19,.88],[.72,.88]],"lamp",{r:.05,s:[0,.8]});for(let e of[.8,.97])i.paint("front",$(e,.74,.066,22),"lens"),i.paint("front",$(e,.74,.036,16),"led");i.line("front",[[.75,.855],[1.12,.855]],.016,"drl"),i.paint("front",[[0,.62],[.55,.62],[.58,.8],[0,.8]],"gloss",{r:.03}),i.text("front","MAN",0,.955,.1,"chrome",{gap:3}),i.line("front",[[0,.42],[1.1,.42]],.012,"gap"),i.paint("front",$(.95,.38,.045,16),"lens"),i.paint("rear",[[0,1.75],[.95,1.75],[.95,2.45],[0,2.45]],"glass",{on:"c",r:.06,min:.02}),i.paint("rear",[[0,.75],[.8,.75],[.8,1],[0,1]],"dark",{r:.03});for(let e=0;e<6;e+=1)i.line("rear",[[0,.78+e*.04],[.78,.78+e*.04]],.016,"plastic",{up:.01});for(let[e,n]of[[.7,"white"],[.84,"amber"],[.98,"redl"]])i.paint("rear",$(1.05,e,.056,20),n);i.line("rear",[[1.02,.98],[1.08,.98]],.05,"red"),i.paint("rear",[[1,2.5],[1.1,2.5],[1.1,2.7],[1,2.7]],"redl",{r:.02,on:"c"}),i.line("rear",[[0,1.6],[1,1.6],[1,.6]],.01,"gap"),i.text("rear","51",0,2.62,.16,["#ffb52e",3.2,.3,0,0]),t.set(...w.white),t.box(1.7,.22,2.2,0,3.02,3.4,{tx:.92,tz:.94}),t.box(1.6,.2,1.6,0,3.02,7.8,{tx:.92,tz:.94}),j(t,()=>{t.set(...w.dark),t.tube([[1,2.62,.3],[1.12,2.62,-.12],[1.2,2.5,-.22],[1.2,2.35,-.22]],.02,6),t.box(.2,.4,.1,1.2,1.96,-.22),t.set(...w.glass),t.box(.17,.36,.01,1.2,1.98,-.165)});for(let e of[-.45,.35])t.set(...w.dark),t.beam([e,1.12,-.02],[e+.42,1.75,.03],.015,.015);i.floor(.26,.8)},plate:[[.5,-.02],[.62,10.5]]};q.cyber={L:5.683,W:2.03,H:1.791,wz:[.9,4.536],wx:[.855,.855],color:"#9ca3af",mats:{body:["#ffffff",0,.3,.82,1]},wheel:[{R:.442,w:.285,rim:.27},{R:.442,w:.285,rim:.27}],rim:{kind:"disc",n:7,col:["#17191d",0,.55,.3,0],side:["#4b4f57",0,.4,.7,0],cal:"#101114",cap:"gloss"},draw(i,t){let e=[.985,1,.46],n=[.985,1.215,5.52],s=[.6,1.772,2.38],r=[.86,.985,.1],a=[.7,1.3,5.6],o=[0,1.791,2.36],l=[0,1.02,0],c=[0,1.315,5.62];i.panel([l,r,e],"body","c"),i.panel([l,e,s,o],"body","c"),i.panel([o,s,a,c],"body","c"),i.panel([e,n,s],"body","c"),i.panel([s,n,a],"body","c");let h=[.955,.6,.5],u=[.955,.66,5.5];i.panel([e,h,u,n]),i.panel([r,[.84,.6,.14],h,e]),i.panel([l,[0,.6,.05],[.84,.6,.14],r]),i.panel([c,a,n,[0,1.215,5.6]],"body","k"),i.panel([[0,1.215,5.6],n,u,[0,.66,5.62]]);let d="plastic";i.panel([[0,.6,.04],[0,.34,.1],[.8,.34,.2],[.86,.6,.12]],d),i.panel([[.86,.6,.12],[.8,.34,.2],[.94,.36,.5],[.965,.6,.5]],d),i.panel([[.965,.6,.5],[.94,.36,.5],[.94,.4,5.45],[.965,.66,5.5]],d),i.panel([[.965,.66,5.5],[.94,.4,5.45],[0,.4,5.56],[0,.66,5.65]],d);let p=f=>{let m=[[-.62,-.1],[-.56,.16],[-.34,.5],[.3,.52],[.56,.24],[.64,-.1]],g=x=>m.map(([y,v])=>[f+y*x,.442+v*x]);i.paint("side",[...g(1.17),[f+.74,0],[f-.72,0]],"plastic",{on:"k",min:.02});let _=g(1);i.paint("side",[..._,[f+.64,0],[f-.62,0]],null,{on:"k",min:.02});for(let x=0;x<_.length-1;x+=1){let[y,v]=[_[x],_[x+1]],M=[0,y[1]>.7&&v[1]>.7?-1:0,y[1]>.7&&v[1]>.7?0:x<2?1:-1];i.t.push(...[[[.99,y[1],y[0]],[.99,v[1],v[0]],[.42,v[1],v[0]]],[[.99,y[1],y[0]],[.42,v[1],v[0]],[.42,y[1],y[0]]]].map(T=>({p:T,n:[M,M,M],m:"gap",k:"w"})),{p:[[.42,.44,f],[.42,y[1],y[0]],[.42,v[1],v[0]]],n:[[1,0,0],[1,0,0],[1,0,0]],m:"gap",k:"w"})}i.line("side",g(1.085),.1,"plastic",{on:"k",up:.035,step:.06})};p(.9),p(4.536),i.paint("top",[[0,1.22],[.8,1.36],[.585,2.34],[0,2.335]],"glass",{on:"c",min:.02}),i.paint("top",[[0,2.4],[.575,2.415],[.61,3.55],[0,3.55]],"glass",{on:"c",min:.02}),i.paint("side",[[1.42,1.115],[2.38,1.7],[2.5,1.692],[3.9,1.445],[3.86,1.205]],"glass",{on:"c",min:.02}),i.line("side",[[2.56,1.13],[2.6,1.7]],.045,"gloss",{on:"c"}),i.line("side",[[3.5,1.17],[3.52,1.53]],.03,"gloss",{on:"c"}),i.line("side",[[1.4,1.095],[2.37,1.715],[3.92,1.455]],.03,"gloss",{on:"c"}),i.line("side",[[1.63,1.04],[1.58,.66]],.008,"gap"),i.line("side",[[2.57,1.08],[2.57,.66]],.008,"gap"),i.line("side",[[3.74,1.13],[3.8,.95],[3.72,.66]],.008,"gap"),i.line("top",[[0,.24],[.8,.52]],.008,"gap");for(let f=0;f<9;f+=1)i.line("top",[[0,3.72+f*.2],[.6+f*.008,3.72+f*.2]],.012,"gap",{on:"c"});i.line("top",[[.625,3.62],[.685,5.55]],.03,"plastic",{on:"c"}),i.line("front",[[0,.985],[.84,.955]],.022,"drl",{up:.004}),i.paint("front",[[0,.76],[.8,.76],[.8,.9],[0,.9]],"gloss"),i.paint("front",[[.5,.5],[.78,.5],[.78,.56],[.5,.56]],"led",{r:.008}),i.line("rear",[[0,1.185],[.95,1.18]],.032,"red",{up:.006}),i.line("rear",[[0,1.185],[.95,1.18]],.055,"gloss",{off:.001}),i.paint("rear",[[0,.44],[.5,.44],[.5,.56],[0,.56]],"gap"),i.line("rear",[[.93,1.15],[.91,.7],[0,.7]],.008,"gap"),j(t,()=>{t.set(...w.plastic),t.beam([.93,1.1,1.62],[1.1,1.14,1.6],.03,.05),t.box(.22,.14,.1,1.13,1.09,1.6,{tx:.9}),t.set(...w.glass),t.box(.19,.115,.01,1.13,1.1,1.655)}),t.set(...w.gap),t.box(1.5,.05,4.9,0,.36,2.8),t.box(1.55,.5,2.4,0,.4,2.75),i.at={w:()=>.98}},plate:[[.47,.1],[.9,5.62]]};q.lambo={qanot:!0,L:4.78,W:2.03,H:1.136,wz:[1.06,3.76],color:"#84cc16",wheel:[{R:.334,w:.255,rim:.262},{R:.356,w:.355,rim:.274}],rim:{kind:"Y",n:5,wa:.26,wb:.15,fork:.35,out:.62,col:"gloss",cal:"#eab308",deep:.05},bot:[[0,.13],[.5,.12],[3.2,.13],[4.2,.18],[4.78,.3]],sh:[[0,.43],[.12,.5],[.5,.655],[1.06,.765],[1.5,.775],[2.2,.81],[3,.885],[3.76,.925],[4.4,.9],[4.78,.87]],top:[[0,.43],[.12,.465],[.5,.555],[1,.655],[1.5,.745],[2.2,.85],[3.4,.945],[4.3,.925],[4.78,.87]],w:[[0,.9],[.5,.975],[1.06,.99],[1.7,.945],[2.4,.94],[3,.985],[3.76,1.012],[4.3,.985],[4.78,.92]],hard:[3,4],sec:[[0,[.08,.02,0,.01,.06,.14,.24]],[1.06,[.05,.02,0,0,.04,.1,.2]],[2.2,[.1,.05,.01,0,.05,.08,.12]],[3.2,[.08,.03,0,0,.05,.09,.17]],[3.76,[.05,.02,0,0,.05,.11,.22]],[4.78,[.12,.05,.01,0,.05,.11,.22]]],nose:[[0,.04],[.15,0],[.5,.06],[.8,.12],[1,.18]],tail:[[0,.26],[.25,.12],[.55,.04],[.8,0],[1,.02]],front:[.95,.46,2.7],back:[.6,.12,4.5],lk:2.4,cab:{top:[[1.12,.67],[1.5,.845],[1.9,1.005],[2.2,1.095],[2.45,1.13],[2.65,1.136],[3,1.115],[3.5,1.035],[4,.96],[4.3,.92]],peak:2.62,w:[[1.1,.74],[2,.8],[2.7,.775],[3.4,.66],[4.3,.5]],tum:[[1.1,.56],[2.6,.54],[4.3,.8]],bf:.36,br:.2,crown:.03,r:.06,curv:.05},draw(i,t){i.arch(1.06,.334,.372,null,{flat:.5}),i.arch(3.76,.356,.392,null,{flat:.5}),i.paint("side",[[1.42,.8],[1.95,1.015],[2.3,1.07],[2.62,1.065],[2.98,.955],[2.86,.87]],"glass",{on:"c",min:.02,r:.02}),i.paint("front",[[0,.69],[.7,.69],[.735,.74],[.52,1.05],[.44,1.085],[0,1.1]],"glass",{on:"c",min:.02,r:.02}),i.paint("top",[[0,2.95],[.4,2.98],[.5,3.2],[.4,4.18],[0,4.22]],"gloss",{on:"c",min:.02});for(let e=0;e<5;e+=1)i.line("top",[[0,3.12+e*.21],[.24,3.16+e*.21],[.4,3.27+e*.19]],.1,"body",{on:"c",up:.022});i.line("top",[[.27,2.35],[.3,2.9]],.012,"gap",{on:"c"}),i.line("side",[[1.62,.82],[1.5,.6],[1.55,.3],[1.66,.22],[2.62,.22],[2.72,.45],[2.9,.84]],.007,"gap"),i.paint("side",[[2.72,.3],[3.1,.42],[3.3,.72],[3.12,.86],[2.98,.855],[2.8,.52]],"mesh",{in:.1,min:.02}),i.line("side",[[2.66,.26],[2.78,.52],[2.97,.87]],.016,"gloss",{up:.006}),i.line("side",[[1.42,.165],[3.36,.165]],.06,"gloss",{up:.03}),i.paint("side",[[1.72,.36],[2.58,.28],[2.66,.44]],"body"),i.paint("front",[[.46,.535],[.7,.565],[.93,.665],[.955,.72],[.8,.7],[.6,.625]],"lamp",{min:.02,s:[0,1]}),i.line("front",[[.52,.558],[.7,.606],[.9,.7]],.016,"drl"),i.line("front",[[.7,.606],[.88,.64]],.016,"drl"),i.paint("front",$(.8,.655,.018,12),"led"),i.paint("front",[[.3,.16],[.86,.18],[.95,.4],[.62,.43],[.4,.34]],"mesh",{in:.1,min:.02}),i.line("front",[[.46,.19],[.6,.36],[.9,.33]],.022,"body",{up:.02}),i.paint("front",[[0,.2],[.27,.2],[.34,.3],[0,.33]],"mesh",{in:.05}),i.line("front",[[0,.14],[.6,.145],[.94,.19]],.04,"gloss",{up:.05}),i.line("top",[[.1,.22],[.28,.55],[.52,1.2]],.008,"gap",{on:"k"}),i.line("top",[[.48,.55],[.62,1.35]],.006,"gap",{on:"k"}),i.paint("rear",[[0,.56],[.55,.6],[.93,.66],[.94,.82],[.8,.845],[0,.845]],"mesh",{in:.05,min:.02});for(let e of[.52,.67,.82])i.line("rear",[[e-.05,.79],[e+.02,.735],[e+.02,.66]],.024,"red",{up:.03}),i.line("rear",[[e+.02,.735],[e+.1,.76]],.024,"red",{up:.03});i.paint("rear",[[0,.18],[.7,.2],[.9,.34],[.86,.46],[.5,.52],[0,.52]],"gloss",{in:.06,min:.02}),Gt(t,[.16,.36,.56,.74],4.62,.16,.22,.4);for(let[e,n]of[[.13,"chrome"],[.11,"gap"]])t.set(...w[n]),t.cylZ(e,.22,6,0,.45,n==="gap"?4.7:4.695);t.set(...w.steel),t.cylZ(.045,.24,14,.05,.45,4.68),t.cylZ(.045,.24,14,-.05,.45,4.68),Ae(t,.86,4.4,1.1,.3,{bow:.1,tilt:-.1,m:"gloss",end:.12,leg:[[.42,.9,4.44]]}),ft(t,1.02,1.72,.955,.2,{h:.11,d:.17}),i.floor(.13)},plate:[[.33,-0],[.6,4.8]]};q.revuelto={...q.lambo,qanot:!1,L:4.947,W:2.033,H:1.16,wz:[1.13,3.909],color:"#f97316",wheel:[{R:.347,w:.265,rim:.262},{R:.372,w:.355,rim:.28}],rim:{kind:"V",n:5,wa:.26,wb:.15,out:.56,col:"gloss",cal:"#c4161c",deep:.05},bot:[[0,.14],[.5,.12],[3.3,.13],[4.3,.18],[4.947,.34]],sh:[[0,.44],[.12,.51],[.5,.665],[1.13,.785],[1.6,.785],[2.3,.82],[3.1,.895],[3.9,.955],[4.5,.945],[4.947,.92]],top:[[0,.44],[.12,.475],[.5,.56],[1,.655],[1.6,.76],[2.3,.86],[3.5,.965],[4.4,.965],[4.947,.92]],w:[[0,.9],[.5,.975],[1.13,.992],[1.8,.94],[2.5,.935],[3.1,.985],[3.909,1.014],[4.45,.99],[4.947,.92]],sec:[[0,[.08,.02,0,.01,.06,.14,.24]],[1.13,[.05,.02,0,0,.04,.1,.2]],[2.3,[.1,.05,.01,0,.05,.08,.12]],[3.3,[.08,.03,0,0,.05,.09,.17]],[3.909,[.05,.02,0,0,.05,.11,.22]],[4.947,[.12,.05,.01,0,.04,.1,.2]]],cab:{top:[[1.18,.67],[1.55,.85],[1.95,1.01],[2.28,1.11],[2.55,1.153],[2.75,1.16],[3.1,1.14],[3.6,1.065],[4.1,.995],[4.4,.955]],peak:2.72,w:[[1.18,.74],[2.1,.81],[2.8,.785],[3.5,.67],[4.4,.5]],tum:[[1.18,.56],[2.7,.54],[4.4,.8]],bf:.36,br:.2,crown:.03,r:.06,curv:.05},draw(i,t){i.arch(1.13,.347,.386,null,{flat:.5}),i.arch(3.909,.372,.41,null,{flat:.5}),i.paint("side",[[1.5,.81],[2.02,1.03],[2.38,1.09],[2.72,1.085],[3.16,.965],[3,.88]],"glass",{on:"c",min:.02,r:.02}),i.paint("front",[[0,.69],[.7,.69],[.735,.74],[.52,1.07],[.44,1.105],[0,1.12]],"glass",{on:"c",min:.02,r:.02}),i.paint("top",[[0,2.62],[.28,2.66],[.4,3.05],[.47,3.3],[.4,4.3],[0,4.34]],"gloss",{on:"c",min:.02}),i.paint("top",[[.05,3.25],[.36,3.35],[.3,4.05],[.05,4.1]],"mesh",{on:"c",in:.05,min:.02});for(let e=0;e<4;e+=1)i.line("top",[[0,3.3+e*.22],[.32,3.42+e*.2]],.03,"steel",{on:"c"});i.line("side",[[1.7,.83],[1.58,.6],[1.63,.3],[1.74,.22],[2.72,.22],[2.8,.45],[2.98,.85]],.007,"gap"),i.paint("side",[[2.8,.26],[3.14,.34],[3.42,.6],[3.36,.8],[3.1,.87],[2.96,.7],[3.05,.56],[2.86,.42]],"mesh",{in:.1,min:.02}),i.line("side",[[2.72,.24],[2.86,.45],[3,.6],[2.92,.74],[3.06,.89]],.03,"gloss",{up:.012}),i.line("side",[[1.5,.165],[3.48,.165]],.06,"gloss",{up:.03}),i.paint("front",[[.48,.5],[.94,.575],[.97,.72],[.84,.72],[.66,.62],[.5,.58]],"gloss",{min:.02,s:[0,1]}),i.line("front",[[.52,.528],[.76,.586],[.95,.7]],.024,"drl",{up:.008}),i.line("front",[[.76,.586],[.93,.565]],.024,"drl",{up:.008});for(let e of[.64,.72])i.paint("front",$(e,.625,.014,10),"led");i.paint("front",[[.26,.17],[.86,.18],[.95,.42],[.6,.45],[.38,.33]],"mesh",{in:.1,min:.02}),i.line("front",[[.44,.2],[.58,.38],[.92,.37]],.026,"gloss",{up:.02}),i.paint("front",[[0,.2],[.24,.2],[.32,.3],[0,.33]],"mesh",{in:.05}),i.line("front",[[0,.145],[.6,.15],[.94,.19]],.04,"gloss",{up:.05}),i.line("top",[[.08,.2],[.22,.55],[.42,1.28]],.008,"gap",{on:"k"}),i.paint("rear",[[0,.6],[.55,.62],[.94,.7],[.94,.86],[.78,.9],[0,.9]],"mesh",{in:.05,min:.02});for(let e of[.8,.72])i.line("rear",[[.5,e+.02],[.7,e],[.92,e+.03]],.018,"red",{up:.03});i.line("rear",[[.7,.8],[.62,.665]],.018,"red",{up:.03}),j(t,()=>{t.set(...w.satin),t.cylZ(.155,.16,6,.185,.77,4.87),t.set(...w.gap),t.cylZ(.132,.17,6,.185,.77,4.872),t.set(...w.steel),t.cylZ(.07,.175,18,.185,.77,4.873),t.set(...w.gap),t.cylZ(.056,.18,18,.185,.77,4.875)}),i.paint("rear",[[0,.2],[.7,.22],[.9,.38],[.84,.54],[0,.54]],"gloss",{in:.06,min:.02}),Gt(t,[.14,.34,.54,.74],4.78,.17,.25,.4),i.line("rear",[[0,.945],[.4,.95],[.72,.925]],.03,"gloss",{up:.03}),ft(t,1.03,1.8,.97,.2,{h:.11,d:.17}),i.floor(.13)},plate:[[.33,0],[.44,4.92]]};q.bugatti={L:4.544,W:2.038,H:1.212,wz:[.94,3.651],color:"#2563eb",wheel:[{R:.344,w:.285,rim:.262},{R:.357,w:.355,rim:.27}],rim:{kind:"Y",n:9,wa:.17,wb:.11,fork:.48,out:.5,col:"satin",side:"gloss",cal:"#2563eb",deep:.05},bot:[[0,.15],[.5,.13],[3.2,.14],[4.1,.19],[4.544,.3]],sh:[[0,.53],[.1,.61],[.4,.745],[.94,.865],[1.4,.87],[2.2,.9],[3,.96],[3.65,.985],[4.2,.94],[4.544,.88]],top:[[0,.53],[.1,.6],[.4,.7],[.9,.8],[1.4,.87],[2.2,.95],[3.4,1],[4.2,.95],[4.544,.88]],w:[[0,.86],[.45,.965],[.94,.995],[1.6,.955],[2.3,.945],[3,.985],[3.651,1.016],[4.2,.98],[4.544,.9]],sec:[[0,[.06,.02,0,.01,.05,.11,.19]],[.94,[.05,.02,0,0,.03,.08,.18]],[2,[.09,.05,.015,0,.03,.06,.1]],[3.651,[.05,.02,0,0,.035,.09,.2]],[4.544,[.12,.05,.01,0,.04,.09,.18]]],nose:[[0,.06],[.2,.01],[.45,0],[.75,.04],[1,.13]],tail:[[0,.28],[.3,.1],[.6,.02],[.85,0],[1,.05]],front:[.85,.34,2.9],back:[.7,.2,3.6],lk:2.4,cab:{top:[[1.05,.81],[1.35,.965],[1.7,1.1],[2.05,1.185],[2.35,1.21],[2.6,1.208],[3,1.165],[3.5,1.075],[4,.98],[4.25,.93]],peak:2.42,w:[[1.05,.76],[1.8,.815],[2.5,.8],[3.2,.7],[4.25,.52]],tum:[[1.05,.55],[2.4,.5],[4.25,.75]],bf:.42,br:.3,crown:.04,r:.09},draw(i,t){i.arch(.94,.344,.384),i.arch(3.651,.357,.398);let e=ke([[2.02,1.2],[2.42,1.145],[2.72,.98],[2.84,.74],[2.78,.5],[2.56,.33],[2.1,.245],[1.42,.235]],8);i.paint("side",[...e,[1.42,0],[4.7,0],[4.7,1.4],[2.02,1.4]],["#0b0e15",0,.2,.3,0],{of:["body"],min:-1.1}),i.paint("side",[[1.42,.895],[1.75,1.04],[2.1,1.125],[2.36,1.115],[2.6,1.01],[2.7,.925]],"glass",{on:"c",min:.02,r:.03}),i.paint("front",[[0,.83],[.7,.83],[.74,.88],[.56,1.1],[.46,1.145],[0,1.17]],"glass",{on:"c",min:.02,r:.03}),i.line("side",e,.034,"chrome",{up:.012,jump:.3}),i.paint("side",[[2.7,.9],[2.8,.72],[2.76,.52],[2.94,.56],[3.1,.74],[3.02,.9]],"mesh",{in:.1,min:.02}),i.line("side",[[1.56,.89],[1.44,.66],[1.5,.36],[1.62,.27]],.007,"gap",{smooth:4}),i.line("side",[[1.32,.17],[3.24,.18]],.05,"carbon",{up:.02}),Ft(i,2.4,.8,"body",.16),i.line("top",[[0,1],[0,4.2]],.035,"chrome",{on:"c",up:.012}),i.paint("top",[[.05,2.85],[.34,2.9],[.4,3.3],[.34,4.05],[.05,4.1]],"gloss",{on:"c",min:.02});for(let s=0;s<6;s+=1)i.line("top",[[.07,3+s*.18],[.34,3.02+s*.18]],.05,"steel",{on:"c"});let n=[[0,.215],[.11,.215],[.155,.3],[.18,.42],[.165,.535],[.11,.6],[0,.625]];i.paint("front",n,"mesh",{in:.05}),i.line("front",ke(n,4),.026,"chrome",{up:.018}),t.set("#c4161c",0,.3,.2),t.push(0,.565,0,0,0,0,1.6,1,1),t.cylZ(.03,.03,20,0,0,-.004),t.pop(),i.paint("front",[[.4,.59],[.9,.665],[.955,.74],[.92,.765],[.42,.675]],"lamp",{min:.02,s:[0,.8]});for(let s=0;s<4;s+=1)i.paint("front",vt([[.455+s*.115,.616+s*.0165],[.545+s*.115,.629+s*.0165],[.545+s*.115,.679+s*.0165],[.455+s*.115,.666+s*.0165]],.01),"led",{min:.02});i.paint("front",[[.24,.2],[.8,.22],[.92,.4],[.84,.51],[.34,.46],[.24,.34]],"mesh",{in:.08,min:.02,r:.03}),i.line("front",[[.4,.565],[.9,.635]],.01,"gloss"),i.line("front",[[0,.155],[.6,.16],[.9,.2]],.04,"carbon",{up:.04}),i.paint("rear",[[0,.5],[.55,.52],[.93,.62],[.94,.8],[.7,.845],[0,.86]],"mesh",{in:.07,min:.02}),i.line("rear",[[0,.775],[.55,.765],[.9,.735]],.02,"red",{up:.07}),i.line("rear",[[0,.745],[.55,.737],[.88,.71]],.012,"satin",{up:.07}),i.paint("rear",[[0,.2],[.66,.22],[.86,.36],[.8,.46],[0,.46]],"gloss",{in:.05,min:.02}),Gt(t,[.34,.52,.7],4.38,.18,.18,.35),t.set(...w.chrome),t.box(.44,.13,.1,0,.32,4.42,{tx:.9}),t.set(...w.gap),t.box(.18,.09,.11,-.1,.34,4.423),t.box(.18,.09,.11,.1,.34,4.423),i.line("rear",[[0,.925],[.5,.925],[.76,.89]],.03,"gloss",{up:.02}),ft(t,1.03,1.66,.985,.2),i.floor(.14)},plate:[[.3,.02],[.62,4.5]]};q.bolide={qanot:!0,L:4.756,W:1.998,H:.995,wz:[1.02,3.77],color:"#2563eb",wheel:[{R:.345,w:.3,rim:.235},{R:.357,w:.37,rim:.235}],rim:{kind:"twin",n:5,wa:.26,wb:.16,in:.24,out:.5,col:"gloss",cal:"#2563eb",deep:.06,lock:"red"},bot:[[0,.1],[.5,.08],[3.4,.09],[4.3,.16],[4.756,.34]],sh:[[0,.4],[.1,.47],[.5,.66],[1.02,.755],[1.5,.72],[2.2,.7],[3,.79],[3.77,.85],[4.4,.8],[4.756,.75]],top:[[0,.38],[.1,.41],[.5,.45],[1,.5],[1.5,.62],[2.2,.7],[3.4,.78],[4.3,.76],[4.756,.73]],w:[[0,.88],[.5,.965],[1.02,.985],[1.6,.9],[2.3,.87],[3,.955],[3.77,.995],[4.3,.965],[4.756,.9]],hard:[3],sec:[[0,[.06,.02,0,.01,.06,.12,.2]],[1.02,[.04,.01,0,0,.04,.09,.17]],[2.2,[.02,0,.05,.08,.1,.12,.15]],[3.77,[.04,.01,0,0,.04,.1,.2]],[4.756,[.16,.06,.01,0,.05,.11,.2]]],nose:[[0,0],[.2,.02],[.5,.06],[.8,.12],[1,.2]],tail:[[0,.34],[.3,.14],[.6,.03],[.85,0],[1,.03]],front:[.9,.3,3.2],back:[.6,.14,4],lk:1.15,cab:{top:[[1.15,.56],[1.5,.73],[1.85,.885],[2.15,.965],[2.4,.993],[2.6,.985],[3,.945],[3.6,.875],[4.2,.8],[4.4,.77]],peak:2.42,w:[[1.15,.58],[1.9,.665],[2.5,.64],[3.2,.5],[4.4,.34]],tum:[[1.15,.55],[2.4,.46],[4.4,.7]],bf:.55,br:.3,crown:.03,r:.07,belt:[[1.15,.52],[1.6,.64],[2.4,.7],[3.4,.8],[4.4,.77]]},draw(i,t){let e="carbon";i.arch(1.02,.345,.392),i.arch(3.77,.357,.402),i.paint("side",[[1.3,0],[1.4,.36],[1.62,.62],[2.7,.66],[3.05,.46],[3.36,.36],[3.4,0]],e,{on:"k",of:["body"],min:.02}),i.where(s=>X(s[2]-4.12,1),e,{on:"k"}),i.where(s=>.3-s[1],e,{on:"k"}),i.paint("side",[[1.45,.69],[1.8,.85],[2.12,.92],[2.42,.91],[2.72,.8],[2.6,.725]],"glass",{on:"c",min:.02,r:.03}),i.paint("front",[[0,.58],[.5,.58],[.56,.64],[.44,.89],[.36,.925],[0,.955]],"glass",{on:"c",min:.02,r:.03}),i.paint("top",[[0,2.75],[.3,2.8],[.38,3.2],[.28,4.3],[0,4.3]],e,{on:"c",min:.02}),t.set(...w.body),t.box(.3,.1,.4,0,.925,2.58,{tz:.55,sz:.08}),t.set(...w.gap),t.box(.26,.07,.02,0,.935,2.375),t.set(...w.body),t.beam([0,.93,2.75],[0,.84,4.3],.02,.15);let n=[[0,.2],[.12,.2],[.19,.28],[.2,.36],[.15,.43],[0,.455]];i.paint("front",n,"mesh",{in:.06,min:.02}),i.line("front",ke(n,4),.022,"chrome",{up:.016}),i.paint("front",[[.26,.13],[.84,.15],[.92,.34],[.6,.4],[.32,.34]],"mesh",{in:.1,min:.02}),i.paint("front",[[.62,.5],[.9,.56],[.94,.67],[.78,.655],[.64,.58]],"lamp",{min:.02,s:[0,.9]});for(let[s,r]of[[.7,.555],[.78,.585],[.86,.618]])i.line("front",[[s,r-.022],[s+.012,r+.025]],.03,"led");i.line("front",[[0,.1],[.6,.1],[.92,.13]],.035,e,{up:.09}),i.line("top",[[.3,.35],[.42,.8],[.5,1.25]],.008,"gap",{on:"k"}),t.set(...w.carbon),j(t,()=>{t.box(.02,.09,1.9,.9,.08,2.4)}),i.paint("rear",[[0,.36],[.86,.4],[.9,.68],[0,.7]],"mesh",{in:.12,min:.02}),j(t,()=>{for(let[s,r]of[[.52,.8],[.52,.3]])t.set(...w.carbon),t.beam([.1,s,4.7],[.8,r,4.6],.1,.05),t.set(...w.red),t.beam([.12,s,4.755],[.8,r,4.655],.012,.02)});for(let[s,r]of[[-.075,.575],[.075,.575],[-.075,.455],[.075,.455]])t.set(...w.satin),t.cylZ(.058,.24,20,s,r,4.68),t.set(...w.gap),t.cylZ(.047,.245,18,s,r,4.682);Gt(t,[.14,.32,.5,.68],4.56,.11,.22,.4),Ae(t,.92,4.42,.955,.32,{bow:.02,tilt:-.14,end:.22,leg:[[.05,.72,4.4]]}),ft(t,.9,1.6,.86,.15,{h:.1,d:.14,col:e}),i.floor(.09)},plate:[[.26,-.02],[.24,4.62]]};q.ferrari={L:4.71,W:1.972,H:1.186,wz:[1.1,3.75],color:"#b91c1c",wheel:[{R:.343,w:.255,rim:.258},{R:.35,w:.315,rim:.258}],rim:{kind:"twin",n:5,wa:.22,wb:.13,in:.22,out:.54,col:"steel",side:"gloss",cal:"#eab308",deep:.05},bot:[[0,.15],[.5,.13],[3.3,.14],[4.2,.2],[4.71,.32]],sh:[[0,.46],[.12,.55],[.45,.7],[1.1,.85],[1.6,.84],[2.3,.855],[3.1,.925],[3.75,.955],[4.3,.92],[4.71,.87]],top:[[0,.46],[.12,.51],[.45,.6],[1,.7],[1.5,.78],[2.3,.88],[3.4,.96],[4.3,.93],[4.71,.87]],w:[[0,.86],[.45,.94],[1.1,.965],[1.8,.915],[2.4,.91],[3.1,.955],[3.75,.984],[4.3,.955],[4.71,.87]],sec:[[0,[.06,.02,0,.01,.06,.13,.22]],[1.1,[.05,.02,0,0,.03,.08,.18]],[2.2,[.09,.05,.02,0,.03,.055,.1]],[3.75,[.05,.02,0,0,.035,.09,.2]],[4.71,[.12,.05,.01,0,.03,.08,.17]]],nose:[[0,.03],[.2,0],[.5,.03],[.8,.09],[1,.17]],tail:[[0,.24],[.3,.09],[.6,.01],[.85,0],[1,.04]],front:[.9,.36,2.8],back:[.65,.17,3.8],lk:1.9,cab:{top:[[1.2,.74],[1.55,.92],[1.9,1.07],[2.2,1.155],[2.45,1.184],[2.65,1.18],[3,1.135],[3.5,1.035],[4,.95],[4.2,.92]],peak:2.5,w:[[1.2,.73],[1.9,.775],[2.6,.755],[3.3,.64],[4.2,.48]],tum:[[1.2,.52],[2.5,.5],[4.2,.8]],bf:.42,br:.24,crown:.04,r:.085},draw(i,t){i.arch(1.1,.343,.38),i.arch(3.75,.35,.388),i.where((e,n)=>X(n[1]-.6,e[2]-1.9),"gloss",{on:"c"}),i.paint("side",[[1.55,.875],[1.88,1.02],[2.2,1.1],[2.48,1.095],[2.8,.995],[2.98,.905],[2.4,.88]],"glass",{on:"c",min:.02,r:.03}),i.paint("front",[[0,.765],[.67,.765],[.71,.82],[.53,1.07],[.44,1.115],[0,1.145]],"glass",{on:"c",min:.02,r:.03}),i.paint("top",[[0,2.85],[.34,2.9],[.4,3.3],[.32,4],[0,4.05]],"glass",{on:"c",min:.02}),i.line("side",[[1.66,.87],[1.55,.62],[1.6,.32],[1.72,.24],[2.58,.24],[2.7,.45],[2.78,.7],[2.76,.89]],.007,"gap",{smooth:4}),i.paint("side",[[2.84,.44],[3.14,.5],[3.3,.7],[3.22,.82],[2.96,.8],[2.88,.62]],"mesh",{in:.09,min:.02,r:.03}),i.line("side",[[1.46,.175],[3.34,.185]],.05,"carbon",{up:.025}),Ft(i,2.5,.74,"body",.15),i.paint("side",[[1.44,.7],[1.5,.7],[1.5,.79],[1.45,.79]],["#eab308",0,.3,.1,0],{min:.02,r:.015}),i.paint("front",[[.36,.485],[.62,.515],[.86,.6],[.945,.7],[.9,.725],[.76,.665],[.58,.6],[.38,.555]],"gloss",{min:.02,s:[0,1]}),i.line("front",[[.6,.575],[.76,.635],[.9,.705]],.016,"drl",{up:.003});for(let[e,n]of[[.68,.583],[.77,.62]])i.paint("front",vt([[e-.035,n-.018],[e+.035,n+.002],[e+.035,n+.026],[e-.035,n+.008]],.006),"led",{min:.02});i.paint("front",[[0,.175],[.5,.185],[.56,.31],[.4,.37],[0,.37]],"mesh",{in:.08,min:.02,r:.02}),i.paint("front",[[.62,.2],[.86,.23],[.92,.42],[.8,.44],[.68,.36]],"mesh",{in:.08,min:.02,r:.02}),i.line("front",[[0,.16],[.6,.165],[.9,.2]],.035,"carbon",{up:.045}),i.line("top",[[0,.3],[.4,.44],[.58,.8],[.64,1.35]],.007,"gap",{smooth:4,on:"k"}),t.set("#eab308",0,.3,.2),t.box(.05,.065,.01,0,.485,.035,{tz:1}),i.paint("rear",[[0,.56],[.9,.6],[.9,.82],[.74,.85],[0,.85]],"gloss",{in:.03,min:.02,r:.02});for(let e of[.5,.73]){let n=s=>vt([[e-s,.725-s*.72],[e+s,.725-s*.72],[e+s,.725+s*.72],[e-s,.725+s*.72]],s*.5);i.line("rear",n(.075),.02,"red",{closed:!0,up:.008}),i.paint("rear",n(.045),"redg",{min:.02})}de(t,[[.17,.7]],4.69,.068,"satin"),i.paint("rear",[[0,.2],[.62,.22],[.82,.36],[.76,.5],[0,.5]],"carbon",{in:.05,min:.02}),Gt(t,[.14,.32,.5,.68],4.56,.17,.21,.4),i.line("rear",[[0,.915],[.5,.915],[.76,.885]],.035,"gloss",{up:.03}),ft(t,.99,1.78,.985,.2,{h:.12}),i.floor(.14)},plate:[[.31,0],[.44,4.7]]};q.mclaren={qanot:!0,L:4.588,W:1.946,H:1.188,wz:[1.06,3.73],color:"#f97316",wheel:[{R:.333,w:.245,rim:.248},{R:.35,w:.315,rim:.26}],rim:{kind:"spoke",n:10,wa:.22,wb:.13,tw:.18,col:"satin",side:"gloss",cal:"#eab308",deep:.05},bot:[[0,.13],[.5,.11],[3.2,.12],[4.1,.2],[4.588,.36]],sh:[[0,.44],[.12,.54],[.45,.71],[1.06,.845],[1.5,.8],[2.2,.8],[3,.9],[3.73,.945],[4.2,.9],[4.588,.82]],top:[[0,.44],[.12,.5],[.45,.575],[1,.67],[1.5,.75],[2.2,.85],[3.3,.93],[4.2,.9],[4.588,.82]],w:[[0,.84],[.45,.935],[1.06,.96],[1.7,.89],[2.3,.865],[3,.935],[3.73,.97],[4.2,.94],[4.588,.85]],sec:[[0,[.06,.02,0,.02,.08,.15,.24]],[1.06,[.05,.02,0,0,.03,.08,.18]],[2.1,[0,0,.05,.06,.03,.04,.1]],[3.73,[.05,.02,0,0,.035,.09,.2]],[4.588,[.16,.07,.02,0,.02,.07,.16]]],nose:[[0,.02],[.2,0],[.5,.05],[.8,.12],[1,.21]],tail:[[0,.34],[.3,.14],[.6,.03],[.85,0],[1,.05]],front:[.95,.4,2.6],back:[.75,.24,3],lk:1.7,cab:{top:[[1.1,.7],[1.45,.89],[1.8,1.05],[2.1,1.145],[2.4,1.186],[2.6,1.185],[3,1.13],[3.5,1.02],[3.9,.93],[4.1,.89]],peak:2.45,w:[[1.1,.68],[1.8,.745],[2.5,.72],[3.2,.57],[4.1,.36]],tum:[[1.1,.5],[2.4,.46],[4.1,.8]],bf:.5,br:.34,crown:.045,r:.1},draw(i,t){i.arch(1.06,.333,.37),i.arch(3.73,.35,.39),i.paint("side",[[1.48,.845],[1.8,.995],[2.12,1.09],[2.45,1.09],[2.78,.985],[2.92,.895],[2.3,.83]],"glass",{on:"c",min:.02,r:.04}),i.paint("front",[[0,.72],[.6,.72],[.65,.78],[.5,1.06],[.4,1.11],[0,1.145]],"glass",{on:"c",min:.02,r:.04}),i.where((e,n)=>X(n[1]-.55,e[2]-1.95),"glass",{on:"c"}),i.paint("top",[[0,2.85],[.22,2.9],[.34,3.3],[.26,3.95],[0,4]],"carbon",{on:"c",min:.02,of:["glass","body"]}),t.set(...w.body),t.box(.26,.09,.4,0,1.125,2.68,{tz:.5,tx:.8,sz:.08}),t.set(...w.gap),t.box(.2,.055,.02,0,1.14,2.475),i.paint("side",[[1.6,.36],[1.92,.55],[2.4,.66],[2.86,.78],[3.16,.82],[3.24,.66],[3.12,.46],[2.7,.33],[2,.24]],"gloss",{min:.02}),i.paint("side",[[2.82,.46],[3.1,.5],[3.18,.66],[3.08,.78],[2.88,.72]],"mesh",{in:.1,min:.02,r:.03}),i.line("side",[[1.58,.35],[1.92,.56],[2.4,.67],[2.88,.795],[3.18,.84]],.025,"body",{up:.012,smooth:4}),i.line("side",[[1.6,.8],[1.52,.6],[1.56,.36]],.007,"gap"),i.line("side",[[1.4,.15],[3.32,.16]],.05,"carbon",{up:.025}),i.paint("front",[[.52,.465],[.72,.5],[.9,.62],[.93,.72],[.84,.715],[.7,.625],[.54,.555]],"lamp",{min:.02,s:[0,1],r:.02}),i.line("front",[[.905,.7],[.88,.625],[.73,.525],[.56,.49]],.022,"drl",{up:.003,smooth:4});for(let[e,n]of[[.7,.565],[.79,.62]])i.paint("front",$(e,n,.022,14),"led",{min:.02});i.paint("front",[[0,.15],[.44,.155],[.5,.27],[.3,.31],[0,.31]],"mesh",{in:.07,min:.02,r:.02}),i.paint("front",[[.54,.16],[.82,.2],[.91,.42],[.8,.46],[.62,.38]],"mesh",{in:.09,min:.02,r:.03}),i.line("front",[[0,.135],[.6,.14],[.88,.18]],.035,"carbon",{up:.05}),i.paint("top",[[.16,.62],[.44,.56],[.5,.95],[.2,1.05]],"gloss",{on:"k",r:.04,in:.03}),i.line("front",[[0,.425],[.05,.425]],.02,"red"),i.paint("rear",[[0,.42],[.6,.44],[.88,.6],[.9,.78],[.66,.84],[0,.8]],"mesh",{in:.08,min:.02,r:.03}),i.line("rear",[[.36,.835],[.62,.855],[.84,.815],[.905,.76],[.885,.62],[.76,.52]],.018,"red",{up:.004,smooth:4}),de(t,[[0,.7]],4.5,.085,"satin"),i.paint("rear",[[0,.2],[.6,.22],[.8,.38],[.7,.42],[0,.4]],"carbon",{in:.04,min:.02}),Gt(t,[.12,.3,.48,.66],4.38,.17,.2,.4),Ae(t,.84,4.24,1.03,.28,{bow:.1,tilt:-.06,m:"body",endm:"carbon",end:.05,leg:[[.38,.86,4.22]],arc:.05}),ft(t,.97,1.7,.97,.19,{h:.1,d:.17}),i.floor(.12)},plate:[[.3,0],[.5,4.52]]};q.koenig={qanot:!0,L:4.61,W:2.03,H:1.21,wz:[1.02,3.72],color:"#f8fafc",wheel:[{R:.336,w:.265,rim:.258},{R:.357,w:.325,rim:.272}],rim:{kind:"twin",n:7,wa:.16,wb:.11,in:.2,out:.48,col:"carbon",side:"gloss",cal:"#f97316",deep:.06,lock:"amber"},bot:[[0,.12],[.5,.1],[3.2,.12],[4.1,.2],[4.61,.36]],sh:[[0,.5],[.12,.6],[.45,.76],[1.02,.87],[1.5,.86],[2.2,.87],[3,.94],[3.72,.985],[4.2,.95],[4.61,.87]],top:[[0,.5],[.12,.56],[.45,.66],[1,.76],[1.5,.83],[2.2,.9],[3.3,.98],[4.2,.96],[4.61,.87]],w:[[0,.88],[.45,.97],[1.02,1],[1.7,.95],[2.3,.94],[3,.985],[3.72,1.013],[4.2,.985],[4.61,.9]],sec:[[0,[.06,.02,0,.01,.05,.11,.2]],[1.02,[.05,.02,0,0,.03,.08,.18]],[2.1,[.1,.05,.02,0,.03,.06,.12]],[3.72,[.05,.02,0,0,.035,.09,.2]],[4.61,[.14,.06,.01,0,.03,.08,.17]]],nose:[[0,.02],[.2,0],[.5,.03],[.8,.09],[1,.18]],tail:[[0,.3],[.3,.12],[.6,.02],[.85,0],[1,.05]],front:[.9,.34,2.9],back:[.7,.2,3.4],lk:2,cab:{top:[[1.06,.78],[1.4,.95],[1.75,1.1],[2.05,1.185],[2.3,1.21],[2.55,1.205],[2.95,1.14],[3.4,1.05],[3.9,.97],[4.1,.94]],peak:2.35,w:[[1.06,.72],[1.8,.79],[2.5,.765],[3.1,.63],[4.1,.42]],tum:[[1.06,.5],[2.3,.44],[4.1,.8]],bf:.52,br:.34,crown:.045,r:.11},draw(i,t){i.arch(1.02,.336,.376),i.arch(3.72,.357,.398),i.where(e=>X(e[1]-(.905+Y(0,e[2]-2.2)*.1),1.135+e[0]*.02-e[1]+Y(0,1.95-e[2])*.8,2.92-e[2],e[2]-1.1),"glass",{on:"c"}),i.paint("front",[[0,.8],[.66,.8],[.7,.86],[.5,1.12],[0,1.16]],"glass",{on:"c",min:.02}),i.paint("top",[[0,2.8],[.24,2.84],[.36,3.2],[.28,3.98],[0,4]],"carbon",{on:"c",min:.02}),i.paint("top",[[0,3],[.18,3.05],[.22,3.7],[0,3.75]],"glass",{on:"c",min:.02,of:["carbon"]}),i.line("top",[[0,1.2],[0,2.75]],.16,"carbon",{on:"c",up:.002}),i.line("top",[[0,.42],[0,1.1]],.16,"carbon",{on:"k",up:.002}),i.line("side",[[1.56,.87],[1.46,.62],[1.52,.32],[1.64,.22],[2.62,.22],[2.76,.5],[2.8,.75],[2.74,.92]],.007,"gap",{smooth:4}),i.paint("side",[[2.6,.36],[2.96,.42],[3.22,.62],[3.24,.82],[3.02,.88],[2.86,.74],[2.78,.54]],"mesh",{in:.11,min:.02,r:.03}),i.paint("side",[[1.52,.36],[2.5,.3],[2.62,.42],[1.6,.46]],"carbon",{min:.02}),i.line("side",[[1.36,.15],[3.32,.16]],.07,"carbon",{up:.05}),i.paint("front",[[.48,.57],[.7,.6],[.9,.69],[.945,.78],[.82,.775],[.6,.69]],"lamp",{min:.02,s:[0,.95],r:.02}),i.line("front",[[.55,.605],[.72,.645],[.9,.745]],.016,"drl",{up:.003,smooth:3});for(let[e,n]of[[.7,.68],[.79,.715]])i.paint("front",$(e,n,.026,16),"led",{min:.02});i.paint("front",[[0,.17],[.38,.175],[.46,.3],[.4,.4],[0,.42]],"mesh",{in:.08,min:.02,r:.03}),i.paint("front",[[.52,.18],[.84,.21],[.93,.42],[.86,.5],[.62,.44]],"mesh",{in:.1,min:.02,r:.03}),i.line("front",[[0,.125],[.6,.13],[.92,.17]],.04,"carbon",{up:.09}),t.set(...w.carbon),j(t,()=>{t.beam([.62,.16,.16],[.96,.24,.5],.05,.012),t.beam([.66,.24,.2],[.97,.33,.52],.05,.012)}),i.paint("rear",[[0,.46],[.62,.48],[.9,.62],[.92,.8],[.6,.8],[0,.78]],"mesh",{in:.06,min:.02,r:.03}),i.paint("rear",[[.46,.815],[.7,.8],[.93,.74],[.94,.84],[.74,.88],[.48,.87]],"redg",{min:.02,r:.02,s:[4,4.7]}),i.line("rear",[[.5,.842],[.72,.835],[.9,.79]],.022,"red",{smooth:3}),i.paint("rear",[[0,.2],[.62,.22],[.84,.38],[.74,.45],[0,.44]],"carbon",{in:.04,min:.02}),de(t,[[.13,.64]],4.6,.06,"satin"),Gt(t,[.14,.32,.5,.68],4.42,.16,.22,.4),Ae(t,.95,4.12,1.18,.36,{bow:.16,tilt:-.1,end:.14,leg:[[.34,.95,3.96]],legw:.16}),ft(t,1.02,1.62,1,.2,{h:.1,d:.18,col:"carbon"}),i.floor(.12)},plate:[[.31,0],[.52,4.57]]};q.pagani={L:4.605,W:2.036,H:1.169,wz:[.95,3.745],color:"#94a3b8",wheel:[{R:.334,w:.255,rim:.248},{R:.352,w:.335,rim:.262}],rim:{kind:"twin",n:7,wa:.22,wb:.13,in:.24,out:.52,tw:.1,col:["#a8adb6",0,.2,.95,0],cal:"#c4161c",deep:.05,lock:"gold"},bot:[[0,.14],[.5,.11],[3.2,.12],[4.1,.2],[4.605,.36]],sh:[[0,.47],[.12,.57],[.45,.74],[.95,.84],[1.5,.8],[2.2,.82],[3,.91],[3.745,.96],[4.2,.92],[4.605,.84]],top:[[0,.47],[.12,.53],[.45,.62],[.95,.72],[1.5,.8],[2.2,.87],[3.3,.95],[4.2,.93],[4.605,.84]],w:[[0,.84],[.45,.955],[.95,.985],[1.6,.91],[2.3,.9],[3,.97],[3.745,1.015],[4.2,.98],[4.605,.87]],sec:[[0,[.06,.02,0,.02,.07,.14,.23]],[.95,[.05,.02,0,0,.035,.09,.19]],[2.1,[.1,.05,.02,0,.04,.08,.14]],[3.745,[.05,.02,0,0,.04,.1,.21]],[4.605,[.14,.06,.02,0,.04,.1,.2]]],nose:[[0,.05],[.2,.01],[.5,.02],[.8,.08],[1,.17]],tail:[[0,.3],[.3,.12],[.6,.02],[.85,.01],[1,.08]],front:[.9,.42,2.5],back:[.75,.28,2.8],lk:1.9,cab:{top:[[1.08,.74],[1.45,.93],[1.8,1.075],[2.1,1.15],[2.35,1.169],[2.6,1.16],[3,1.095],[3.5,1],[4,.93],[4.2,.905]],peak:2.4,w:[[1.08,.7],[1.8,.76],[2.5,.74],[3.2,.6],[4.2,.42]],tum:[[1.08,.55],[2.4,.52],[4.2,.8]],bf:.48,br:.34,crown:.045,r:.1},draw(i,t){i.arch(.95,.334,.372),i.arch(3.745,.352,.392),i.where(n=>.27-n[1],"carbon",{on:"k"}),i.paint("side",[[1.48,.85],[1.8,.985],[2.12,1.075],[2.42,1.07],[2.72,.965],[2.82,.885],[2.2,.845]],"glass",{on:"c",min:.02,r:.04}),i.paint("front",[[0,.76],[.62,.76],[.67,.82],[.5,1.05],[.4,1.095],[0,1.125]],"glass",{on:"c",min:.02,r:.04}),i.line("top",[[0,1.9],[0,2.85]],.07,"carbon",{on:"c",up:.004}),i.paint("top",[[.08,1.98],[.4,2.02],[.42,2.5],[.08,2.55]],"glass",{on:"c",min:.02,r:.04}),i.paint("top",[[.06,2.85],[.3,2.9],[.38,3.25],[.3,3.85],[.06,3.9]],"glass",{on:"c",min:.02,r:.04}),i.line("top",[[.2,3],[.2,3.8]],.02,"body",{on:"c"}),i.line("side",[[1.58,.82],[1.46,.6],[1.5,.34],[1.62,.24],[2.54,.24],[2.66,.46],[2.68,.7],[2.6,.86]],.007,"gap",{smooth:4}),i.paint("side",[[2.74,.5],[3.02,.54],[3.2,.7],[3.1,.82],[2.86,.78]],"mesh",{in:.09,min:.02,r:.05}),i.paint("side",[[1.4,.52],[1.58,.6],[1.55,.74],[1.36,.72]],"mesh",{in:.06,min:.02,r:.03}),i.line("side",[[1.32,.15],[3.32,.16]],.05,"carbon",{up:.03}),i.line("side",[[2.44,.72],[2.6,.73]],.02,"chrome",{up:.012});let e=$(0,.355,.27,40,.085).filter(n=>n[0]>=-1e-6).sort((n,s)=>n[1]-s[1]);i.paint("front",[[0,.27],...e.filter(n=>n[1]>.272&&n[1]<.438),[0,.44]],"mesh",{in:.06,min:.02}),i.line("front",[[0,.27],...e.filter(n=>n[1]>.272&&n[1]<.438),[0,.44]],.014,"chrome",{up:.008}),i.paint("front",[[.42,.19],[.8,.22],[.88,.38],[.74,.45],[.48,.38]],"mesh",{in:.08,min:.02,r:.04}),i.paint("front",[[.52,.53],[.7,.545],[.88,.63],[.91,.72],[.78,.72],[.58,.64]],"gloss",{min:.02,r:.04,s:[0,.9]});for(let[n,s]of[[.635,.592],[.785,.652]])i.paint("front",$(n,s,.044,20),"chrome",{min:.02}),i.paint("front",$(n,s,.03,18),"led",{min:.02});i.line("front",[[.52,.485],[.7,.5],[.86,.57]],.012,"drl",{up:.004,smooth:3}),i.line("front",[[0,.145],[.6,.15],[.9,.19]],.035,"carbon",{up:.05}),i.line("top",[[.08,.25],[.16,.7],[.4,1.2]],.006,"gap",{on:"k"}),i.paint("rear",[[0,.44],[.56,.46],[.86,.62],[.86,.78],[.56,.82],[0,.82]],"mesh",{in:.06,min:.02,r:.05}),i.line("rear",[[0,.44],[.56,.46],[.86,.62],[.86,.78],[.56,.82],[0,.82]],.016,"chrome",{up:.006}),j(t,()=>{for(let[n,s]of[[.72,.7],[.6,.655],[.5,.59]]){t.set(...w.chrome);let r=4.5-.4*n*n;t.cylZ(.052,.1,22,n,s,r),t.set(...w.red),t.cylZ(.038,.104,20,n,s,r+.002)}}),t.set(...w.chrome),t.cylZ(.165,.1,32,0,.665,4.54),t.set(...w.gap),t.cylZ(.152,.104,32,0,.665,4.542);for(let[n,s]of[[-.062,.727],[.062,.727],[-.062,.603],[.062,.603]])t.set(...w.satin),t.cylZ(.055,.16,20,n,s,4.54),t.set(...w.gap),t.cylZ(.045,.165,18,n,s,4.542);i.paint("rear",[[0,.19],[.6,.21],[.8,.36],[.7,.41],[0,.39]],"carbon",{in:.04,min:.02}),Gt(t,[.12,.28,.44,.62],4.4,.16,.19,.4),j(t,()=>{t.set(...w.carbon),t.beam([.7,.8,1.35],[.98,1.02,1.42],.025,.05),t.set(...w.body),t.push(1.03,1.04,1.44,0,-.15,0),t.sphere(1,0,0,0,18,12,{sx:.125,sy:.055,sz:.1}),t.set(...w.glass),t.push(0,0,.055,0,0,0,.1,.042,1),t.cylZ(1,.06,20,0,0,0),t.pop(),t.pop()}),i.floor(.13)},plate:[[.23,-0],[.3,4.58]]};q.mavsum={qanot:!0,...q.porsche,W:1.95,color:"#7c3aed",rim:{kind:"twin",n:5,wa:.26,wb:.16,in:.24,out:.54,col:"gloss",cal:"#eab308",deep:.06,lock:"red"},draw(i,t,e){q.porsche.draw(i,t,e),i.line("top",[[.13,.2],[.13,1.42]],.09,"white",{on:"k",up:.001}),i.line("top",[[.13,2.35],[.13,2.9]],.09,"white",{on:"c",up:.001}),i.paint("side",$(2.16,.6,.185,36),"white",{min:.02,of:["body"]}),i.text("side","51",2.16,.6,.2,"dark",{up:.003,w:.04}),i.line("side",[[.45,.34],[1,.3],[4.3,.42]],.05,"white",{up:.001}),i.line("front",[[0,.165],[.55,.165],[.84,.2]],.035,"carbon",{up:.1}),i.line("side",[[1.44,.2],[3.05,.2]],.06,"carbon",{up:.06}),Ae(t,.86,4.12,1.24,.3,{bow:.02,tilt:-.16,end:.2,leg:[[.34,.93,4.06]],legw:.14})}};var yt=(i,t)=>i.set(...Array.isArray(t)?t:w[t]);function ft(i,t,e,n,s=.2,r={}){let a=r.h??.135,o=r.d??.16;j(i,()=>{yt(i,r.leg||"gloss"),i.beam([t-s*.5-.1,n-(r.drop??.07),e+(r.back??.02)],[t-s*.2,n-a*.3,e],.03,.075),yt(i,r.col||"body"),i.push(t,n,e,0,-.12,0),i.sphere(1,0,0,0,18,12,{sx:s*.56,sy:a*.54,sz:o*.62,t0:0}),yt(i,"gloss"),i.push(0,0,o*.3,0,0,0,s*.5,a*.46,1),i.cylZ(1,.06,20,0,0,0),i.pop(),yt(i,"glass"),i.push(0,0,o*.3,0,0,0,s*.45,a*.4,1),i.cylZ(1,.066,20,0,0,0),i.pop(),i.pop()})}function de(i,t,e,n=.045,s="chrome",r=.14){j(i,()=>{for(let[a,o]of t)yt(i,s),i.cylZ(n,r,22,a,o,e-r/2),yt(i,"gap"),i.cylZ(n*.84,r,20,a,o,e-r/2+.004)})}var Ft=(i,t,e,n="body",s=.19)=>{i.paint("side",vt([[t,e-.022],[t+s,e-.017],[t+s,e+.022],[t,e+.017]],.015),"dark"),i.line("side",[[t+.012,e+.001],[t+s-.012,e+.004]],.022,n,{up:.016})};function Vt(i,t){i.paint("side",t.dlo,"glass",{on:"c",r:t.r??.03,min:.02}),t.old&&i.paint("front",t.old,"glass",{on:"c",r:.035,min:.02,s:[0,t.olds??i.D.L*.6]}),t.orqa&&i.paint("rear",t.orqa,"glass",{on:"c",r:.04,min:.02,s:[i.D.L*.45,i.D.L]});for(let[e,n,s=.06,r="gloss"]of t.ust||[])i.line("side",[e,n],s,r,{on:"c"});t.xrom&&i.line("side",vt(t.dlo,t.r??.03),.016,t.xrom,{on:"c",closed:!0,up:.006})}function Ae(i,t,e,n,s=.28,r={}){let a=[[0,0],[.06,.035],[.3,.055],[.7,.035],[1,0],[.7,.008],[.3,.008]].map(([d,p])=>[d*s,p*(r.t??1)*s*1.6]),o=r.tilt??-.12,l=a.map(([d,p])=>[d*J(o)-p*Q(o),d*Q(o)*-1+p*J(o)]),c=10,h=r.bow??.04,u=d=>d/c*t;j(i,()=>{yt(i,r.m||"carbon");for(let d=0;d<c;d+=1){let p=u(d),f=u(d+1),m=h*(p/t)**2,g=h*(f/t)**2,_=x=>(r.arc??0)*(x/t)**2;for(let x=0;x<l.length;x+=1){let y=l[x],v=l[(x+1)%l.length];i.quad([p,n+y[1]-_(p),e+y[0]+m],[p,n+v[1]-_(p),e+v[0]+m],[f,n+v[1]-_(f),e+v[0]+g],[f,n+y[1]-_(f),e+y[0]+g])}}r.end!==0&&(yt(i,r.endm||r.m||"carbon"),i.box(.018,r.end??.13,s*1.12,t,n-(r.end??.13)*.62,e+h+s*.5));for(let[d,p,f]of r.leg||[])yt(i,r.legm||"gloss"),i.beam([d,p,f],[d,n+.01,e+s*.42],.022,r.legw??.1)})}var Gt=(i,t,e,n,s,r,a="gloss")=>j(i,()=>{yt(i,a);for(let o of t)i.box(.014,s,r,o,n,e-r/2,{tz:.7,sz:.03})}),ws=(i,t,e,n,s)=>i.where(r=>X(t+r[2]*.05-r[0],e-r[2],(r[1]-n)*2),s,{on:"k"});function bs(i,t,e,n,s,r,a){let o=a?1:-1,l=[[0,.085],[n*.8,.075],[n*.97,.045],[n+.012,-.02],[n+.014,-.26]];j(i,()=>{for(let c=0;c<l.length-1;c+=1){let[h,u]=[l[c],l[c+1]],d=(p,f,m)=>[p[0]+(p[0]>n*.9?m:0),f,t+o*(p[1]+(p[0]>n*.9?0:m))];yt(i,r),i.dquad(d(h,e,-.015),d(u,e,-.015),d(u,e+s*.3,0),d(h,e+s*.3,0)),i.dquad(d(h,e+s*.3,0),d(u,e+s*.3,0),d(u,e+s*.7,0),d(h,e+s*.7,0)),i.dquad(d(h,e+s*.7,0),d(u,e+s*.7,0),d(u,e+s,-.02),d(h,e+s,-.02)),yt(i,"rubber"),i.dquad(d(h,e+s*.4,.006),d(u,e+s*.4,.006),d(u,e+s*.6,.006),d(h,e+s*.6,.006))}})}q.taxi={...q.jiguli,color:"#e8b51c",draw(i,t,e){q.jiguli.draw(i,t,e),yt(t,"dark"),t.box(.62,.03,.22,0,1.435,2.12),t.set("#ffd23a",1.5,.4,0),t.box(.54,.13,.16,0,1.465,2.12,{tx:.94,tz:.8});for(let n=0;n<14;n+=1)for(let s of[0,1])(n+s)%2===0&&i.paint("side",[[1.1+n*.125,.7+s*.05],[1.225+n*.125,.7+s*.05],[1.225+n*.125,.75+s*.05],[1.1+n*.125,.75+s*.05]],"dark",{on:"k",of:["body"]})}};var fl={sedan:"bmw",suv:"range",super:"porsche",hyper:"koenig",van:"damas",truck:"kamaz",bus:"bus",cyber:"cyber",fly:"tesla"},Ts=i=>q[i.id]&&i.id!=="taxi"?i.id:fl[i.style]||"bmw";function As(i){let t=q[i],e=t.sh&&rt(t.top),n=t.cab&&rt(t.cab.top),s=t.Lb||t.L,r=t.cab&&t.cab.top;return{id:i,L:t.L,W:t.W,H:t.H,color:t.color,tepa:a=>{let o=a+t.L/2;return e?Y(o<=s?e(o):0,o>=r[0][0]&&o<=r[r.length-1][0]?n(o):0):o<2.36?K(1.02,1.79,Y(0,o)/2.36):K(1.79,1.31,X(1,(o-2.36)/3.2))}}}var pl={sport:{kind:"twin",n:5,wa:.28,wb:.18,in:.24,out:.52,col:["#9ca3af",0,.2,.85,0],side:"gloss"},yulduz:{kind:"spoke",n:5,wa:.55,wb:.22,col:["#f8fafc",0,.2,.6,0],side:["#cbd5e1",0,.3,.6,0]},neon:{glow:"#22d3ee"},oltin:{kind:"Y",n:6,wa:.24,wb:.14,fork:.42,out:.52,col:["#facc15",0,.2,.9,0],side:["#a16207",0,.3,.9,0]}};function ml(i,t,e,n){if(!e.sh||e.Lb&&e.Lb<3||e.L>7)return;let s=rt(e.bot),r=rt(e.w),a=e.wz[0]+e.wheel[0].R+.12,o=e.wz[1]-e.wheel[1].R-.12;if(n.kit){i.line("side",[[a,s(a)+.05],[o,s(o)+.05]],.08,"gloss",{up:.05});let h=s(0)+.045,u=r(0);i.line("front",[[0,h],[u*.6,h+.005],[u*.97,h+.035]],.05,"gloss",{up:.07}),i.line("rear",[[0,s(e.L)+.05],[r(e.L)*.8,s(e.L)+.06]],.05,"gloss",{up:.05})}if(e.qanot)return;if(e.H>1.6){let h=e.cab.top,u=h[h.length-1][0],d=rt(h);for(;d(u)<e.H-.12;)u-=.02;yt(t,"gloss"),t.box(rt(e.cab.w)(u)*1.45,.035,.34,0,d(u)-.005,u+.08,{tz:.9});return}let l=e.L-.42,c=rt(e.top)(l);Ae(t,r(l)*.86,l,c+.17,.26,{bow:.06,end:.1,leg:[[.42,c-.06,l+.1]]})}function Es(i,t={},e=1){let n=q[i];if(!n)return null;let s=new En(n,e),r=t||{},a=s.g;n.sh&&s.shell(),n.cab&&s.cabin(),n.draw(s,a,r),(r.kit||r.spoiler)&&ml(s,a,n,r);let o={...n.mats};r.finish&&(o.body=o.roof=["#ffffff",0,.05,1,1]),r.tint&&(o.glass=["#010203",0,.03,.75]);let l={...n.rim,...pl[r.wheels]||{}};r.rims&&(l.col=[r.rims,0,.22,.85,0],l.side=l.kind==="disc"||l.kind==="cover"?l.side:[r.rims,0,.3,.85,0],l.hubCol=l.col);let c=n.plate.map(([u,d],p)=>{let f=p?"rear":"front",m=[0,.2].map(x=>s.hit(f,x,u)).filter(Boolean),g=m.map(x=>x.p[2]),_=p?Y(d,...g)+.018:X(d,...g)-.018;return[u,_-n.L/2,m[0]?Y(-.3,X(.3,m[0].n[1])):0]}),h={id:i,L:n.L,W:n.W,H:n.H,body:s.build(o),plate:c,wheels:[]};return n.wz.forEach((u,d)=>{let p={...l,...n.wheel[d],q:e},f=n.wx?n.wx[d]:s.at.w(u)-.012-p.w/2;h.wheels.push({x:f,y:p.R,z:u-n.L/2,r:p.R,front:d===0,geo:ys(p),still:Ms(p,d===0)})}),h}var I0=new Set(Object.keys(q));var gl=["position","normal","aC","aP"],We=i=>gl.map(t=>i.attributes[t].array);function _l(i,t){for(let e=0;e<i.length/3;e+=1)if(!t[e*4]&&!t[e*4+1]&&!t[e*4+2]){let n=(e-e%3)*3,[s,r,a,o,l,c]=[3,4,5,6,7,8].map(d=>i[n+d]-i[n+d%3]),h=[r*c-a*l,a*o-s*c,s*l-r*o],u=Math.hypot(...h);for(let d=0;d<3;d+=1)t[e*4+d]=u>1e-9?Math.round(h[d]/u*127):d===1?127:0}}function Cn([i,t,e,n]){_l(i,t);let s=i.length/3,r=new Int32Array(t.buffer),a=new Int32Array(e.buffer),o=new Int32Array(n.buffer),l=new Int32Array(s*3),c=new Uint32Array(s),h=1<<Math.ceil(Math.log2(s*2+2)),u=new Int32Array(h).fill(-1),d=[];for(let g=0;g<s*3;g+=1)l[g]=Math.round(i[g]*5e3);for(let g=0;g<s;g+=1){let _=l[g*3],x=l[g*3+1],y=l[g*3+2],v=(Math.imul(_,73856093)^Math.imul(x,19349663)^Math.imul(y,83492791)^Math.imul(r[g],2654435)^a[g]^Math.imul(o[g],31))>>>0;for(v&=h-1;;){let M=u[v];if(M<0){u[v]=d.length,c[g]=d.length,d.push(g);break}let T=d[M];if(l[T*3]===_&&l[T*3+1]===x&&l[T*3+2]===y&&r[T]===r[g]&&a[T]===a[g]&&o[T]===o[g]){c[g]=M;break}v=v+1&h-1}}let p=d.length,f=new Float32Array(p*3),m=[new Int32Array(p),new Int32Array(p),new Int32Array(p)];return d.forEach((g,_)=>{f[_*3]=i[g*3],f[_*3+1]=i[g*3+1],f[_*3+2]=i[g*3+2],m[0][_]=r[g],m[1][_]=a[g],m[2][_]=o[g]}),{p:f,n:new Int8Array(m[0].buffer),c:new Uint8Array(m[1].buffer),a:new Uint8Array(m[2].buffer),i:p<65536?Uint16Array.from(c):c}}function Rs(i){let t=[[We(i.body),1,0,0,0]];for(let a of i.wheels)for(let o of[a.geo,a.still])for(let l of[1,-1])t.push([We(o),l,l*a.x,a.y,a.z]);let e=t.reduce((a,[o])=>a+o[0].length/3,0),n=new Float32Array(e*3),s=[new Int8Array(e*4),new Uint8Array(e*4),new Uint8Array(e*4)],r=0;for(let[a,o,l,c,h]of t)for(let u=0,d=a[0].length/3;u<d;u+=1,r+=1){let p=o<0&&u%3?u+(u%3===1?1:-1):u;n[r*3]=a[0][p*3]*o+l,n[r*3+1]=a[0][p*3+1]+c,n[r*3+2]=a[0][p*3+2]+h;for(let f=0;f<3;f+=1)for(let m=0;m<4;m+=1)s[f][r*4+m]=a[f+1][p*4+m]*(o<0&&!f&&!m?-1:1)}return[n,...s]}function xl([i,...t],e){let n=i.length/3,s=new Map,r=new Int32Array(n),a=[];for(let h=0;h<n;h+=1){let u=[0,1,2].map(m=>Math.round(i[h*3+m]/e+(m?.5:0))),d=((u[0]+512)*1024+u[1]+512)*1024+u[2]+512,p=s.get(d);p===void 0&&(s.set(d,p=a.length),a.push([0,0,0,0]));let f=a[p];r[h]=p;for(let m=0;m<3;m+=1)f[m]+=i[h*3+m];f[3]+=1}let o=[];for(let h=0;h<n;h+=3)r[h]!==r[h+1]&&r[h+1]!==r[h+2]&&r[h]!==r[h+2]&&o.push(h,h+1,h+2);let l=new Float32Array(o.length*3),c=t.map(h=>new h.constructor(o.length*4));return o.forEach((h,u)=>{let d=a[r[h]];for(let p=0;p<3;p+=1)l[u*3+p]=d[p]/d[3];c.forEach((p,f)=>{for(let m=0;m<4;m+=1)p[u*4+m]=t[f][h*4+m]})}),[l,...c]}onmessage=({data:{n:i,id:t,style:e,tune:n,q:s,bitta:r}})=>{let a=e?Ts({id:t,style:e}):t,o=Es(a,n,s),l={n:i,plate:o.plate};if(e){let h=As(a);l.o=[h.L,h.W,h.H,h.tepa(0)]}r?l.body=Cn(s<.2?xl(Rs(o),r):Rs(o)):(l.body=Cn(We(o.body)),l.wheels=o.wheels.map(h=>({x:h.x,y:h.y,z:h.z,r:h.r,front:h.front,geo:Cn(We(h.geo)),still:Cn(We(h.still))})));let c=[l.body,...(l.wheels||[]).flatMap(h=>[h.geo,h.still])].flatMap(h=>Object.values(h).map(u=>u.buffer));postMessage(l,c)};})();
