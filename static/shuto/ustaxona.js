(()=>{var ds=1;var fs=3;var ti=0,ei=1,ni=2,ii=3,si=4,ri=5,oi=6,ai=7,ps=0,ms=1,gs=2;var wi=1,Ai=2,Ti=3,Ei=4,Ri=5,Ci=6,Ii=7;var Pi=300;var _s=302;var li=1e3,We=1001,ci=1002;var xs=1006;var ys=1008;var vs=1009;var bs=1015;var Ms=1023;var Ye=2300,xn=2301,gn=2302,hi=2303,ui=2400,di=2401,fi=2402;var Li="",Gt="srgb",pi="srgb-linear",mi="linear",_n="srgb";var Ss=35044;var qe=2e3,gi=2001;function Xs(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}var Ys={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Ys.Float16Array=Float16Array);function Zs(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function _i(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}var Ji={},yn=null;function ws(n){let t=n[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=n[1];e&&e.isStackTrace?n[0]+=" "+e.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function At(...n){n=ws(n);let t="THREE."+n.shift();if(yn)yn("warn",t,...n);else{let e=n[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...n)}}function gt(...n){n=ws(n);let t="THREE."+n.shift();if(yn)yn("error",t,...n);else{let e=n[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...n)}}function ae(...n){let t=n.join(" ");t in Ji||(Ji[t]=!0,At(...n))}var Js={[ti]:ti,[ni]:oi,[si]:si,[ii]:ri,[ei]:ei,[oi]:ni,[ai]:ai,[ri]:ii},xe=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let s=i[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},Ct=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Vl=Math.PI/180,$s=180/Math.PI;function Fn(){let n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Ct[n&255]+Ct[n>>8&255]+Ct[n>>16&255]+Ct[n>>24&255]+"-"+Ct[t&255]+Ct[t>>8&255]+"-"+Ct[t>>16&15|64]+Ct[t>>24&255]+"-"+Ct[e&63|128]+Ct[e>>8&255]+"-"+Ct[e>>16&255]+Ct[e>>24&255]+Ct[i&255]+Ct[i>>8&255]+Ct[i>>16&255]+Ct[i>>24&255]).toLowerCase()}function nt(n,t,e){return Math.max(t,Math.min(e,n))}function Ks(n,t){return(n%t+t)%t}function Hn(n,t,e){return(1-e)*n+e*t}function Di(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Qs(n,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return n;let e=Di(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/e,-1)}function js(n,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return n;let e=Di(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*e)}var St=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=nt(this.x,t.x,e.x),this.y=nt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=nt(this.x,t,e),this.y=nt(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(nt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(nt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*s+t.x,this.y=r*s+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ht=class{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,o,a){let l=i[s+0],c=i[s+1],h=i[s+2],d=i[s+3],u=r[o+0],f=r[o+1],p=r[o+2],m=r[o+3];if(d!==m||l!==u||c!==f||h!==p){let g=l*u+c*f+h*p+d*m;g<0&&(u=-u,f=-f,p=-p,m=-m,g=-g);let x=1-a;if(g<.9995){let v=Math.acos(g),y=Math.sin(v);x=Math.sin(x*v)/y,a=Math.sin(a*v)/y,l=l*x+u*a,c=c*x+f*a,h=h*x+p*a,d=d*x+m*a}else{l=l*x+u*a,c=c*x+f*a,h=h*x+p*a,d=d*x+m*a;let v=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=v,c*=v,h*=v,d*=v}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,i,s,r,o){let a=i[s],l=i[s+1],c=i[s+2],h=i[s+3],d=r[o],u=r[o+1],f=r[o+2],p=r[o+3];return t[e]=a*p+h*d+l*f-c*u,t[e+1]=l*p+h*u+c*d-a*f,t[e+2]=c*p+h*f+a*u-l*d,t[e+3]=h*p-a*d-l*u-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(i/2),h=a(s/2),d=a(r/2),u=l(i/2),f=l(s/2),p=l(r/2);switch(o){case"XYZ":this._x=u*h*d+c*f*p,this._y=c*f*d-u*h*p,this._z=c*h*p+u*f*d,this._w=c*h*d-u*f*p;break;case"YXZ":this._x=u*h*d+c*f*p,this._y=c*f*d-u*h*p,this._z=c*h*p-u*f*d,this._w=c*h*d+u*f*p;break;case"ZXY":this._x=u*h*d-c*f*p,this._y=c*f*d+u*h*p,this._z=c*h*p+u*f*d,this._w=c*h*d-u*f*p;break;case"ZYX":this._x=u*h*d-c*f*p,this._y=c*f*d+u*h*p,this._z=c*h*p-u*f*d,this._w=c*h*d+u*f*p;break;case"YZX":this._x=u*h*d+c*f*p,this._y=c*f*d+u*h*p,this._z=c*h*p-u*f*d,this._w=c*h*d-u*f*p;break;case"XZY":this._x=u*h*d-c*f*p,this._y=c*f*d-u*h*p,this._z=c*h*p+u*f*d,this._w=c*h*d+u*f*p;break;default:At("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],d=e[10],u=i+a+d;if(u>0){let f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(o-s)*f}else if(i>a&&i>d){let f=2*Math.sqrt(1+i-a-d);this._w=(h-l)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+c)/f}else if(a>d){let f=2*Math.sqrt(1+a-i-d);this._w=(r-c)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+d-i-a);this._w=(o-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(nt(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-i*c,this._z=r*h+o*c+i*l-s*a,this._w=o*h-i*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let i=t._x,s=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(i=-i,s=-s,r=-r,o=-o,a=-a);let l=1-e;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+i*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this._onChangeCallback()}else this._x=this._x*l+i*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},O=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion($i.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion($i.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,i=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*i),h=2*(a*e-r*s),d=2*(r*i-o*e);return this.x=e+l*c+o*d-a*h,this.y=i+l*h+a*c-r*d,this.z=s+l*d+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=nt(this.x,t.x,e.x),this.y=nt(this.y,t.y,e.y),this.z=nt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=nt(this.x,t,e),this.y=nt(this.y,t,e),this.z=nt(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(nt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-i*l,this.z=i*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return kn.copy(this).projectOnVector(t),this.sub(kn)}reflect(t){return this.sub(kn.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(nt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},kn=new O,$i=new Ht,Q=class{static{this.prototype.isMatrix3=!0}constructor(t,e,i,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,l,c)}set(t,e,i,s,r,o,a,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=i,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],h=i[4],d=i[7],u=i[2],f=i[5],p=i[8],m=s[0],g=s[3],x=s[6],v=s[1],y=s[4],_=s[7],b=s[2],w=s[5],T=s[8];return r[0]=o*m+a*v+l*b,r[3]=o*g+a*y+l*w,r[6]=o*x+a*_+l*T,r[1]=c*m+h*v+d*b,r[4]=c*g+h*y+d*w,r[7]=c*x+h*_+d*T,r[2]=u*m+f*v+p*b,r[5]=u*g+f*y+p*w,r[8]=u*x+f*_+p*T,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-i*r*h+i*a*l+s*r*c-s*o*l}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],d=h*o-a*c,u=a*l-h*r,f=c*r-o*l,p=e*d+i*u+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return t[0]=d*m,t[1]=(s*c-h*i)*m,t[2]=(a*i-s*o)*m,t[3]=u*m,t[4]=(h*e-s*l)*m,t[5]=(s*r-a*e)*m,t[6]=f*m,t[7]=(i*l-c*e)*m,t[8]=(o*e-i*r)*m,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return ae("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Wn.makeScale(t,e)),this}rotate(t){return ae("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Wn.makeRotation(-t)),this}translate(t,e){return ae("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Wn.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Wn=new Q,Ki=new Q().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Qi=new Q().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function tr(){let n={enabled:!0,workingColorSpace:pi,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===_n&&(s.r=ie(s.r),s.g=ie(s.g),s.b=ie(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===_n&&(s.r=De(s.r),s.g=De(s.g),s.b=De(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Li?mi:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[pi]:{primaries:t,whitePoint:i,transfer:mi,toXYZ:Ki,fromXYZ:Qi,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Gt},outputColorSpaceConfig:{drawingBufferColorSpace:Gt}},[Gt]:{primaries:t,whitePoint:i,transfer:_n,toXYZ:Ki,fromXYZ:Qi,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Gt}}}),n}var Vt=tr();function ie(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function De(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var we,vn=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{we===void 0&&(we=_i("canvas")),we.width=t.width,we.height=t.height;let s=we.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=we}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=_i("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=ie(r[o]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(ie(e[i]/255)*255):e[i]=ie(e[i]);return{data:e,width:t.width,height:t.height}}else return At("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},er=0,bn=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:er++}),this.uuid=Fn(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(qn(s[o].image)):r.push(qn(s[o]))}else r=qn(s);i.url=r}return e||(t.images[this.uuid]=i),i}};function qn(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?vn.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(At("Texture: Unable to serialize Texture."),{})}var nr=0,Xn=new O,Ne=class n extends xe{constructor(t=n.DEFAULT_IMAGE,e=n.DEFAULT_MAPPING,i=We,s=We,r=xs,o=ys,a=Ms,l=vs,c=n.DEFAULT_ANISOTROPY,h=Li){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:nr++}),this.uuid=Fn(),this.name="",this.source=new bn(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new St(0,0),this.repeat=new St(1,1),this.center=new St(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Q,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Xn).x}get height(){return this.source.getSize(Xn).y}get depth(){return this.source.getSize(Xn).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){At(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){At(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Pi)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case li:t.x=t.x-Math.floor(t.x);break;case We:t.x=t.x<0?0:1;break;case ci:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case li:t.y=t.y-Math.floor(t.y);break;case We:t.y=t.y<0?0:1;break;case ci:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Ne.DEFAULT_IMAGE=null;Ne.DEFAULT_MAPPING=Pi;Ne.DEFAULT_ANISOTROPY=1;var xi=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,i=0,s=1){this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*i+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=nt(t.w,-1,1);this.w=2*Math.acos(e);let i=Math.sqrt(1-e*e);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/i,this.y=t.y/i,this.z=t.z/i),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r,l=t.elements,c=l[0],h=l[4],d=l[8],u=l[1],f=l[5],p=l[9],m=l[2],g=l[6],x=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-m)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+m)<.1&&Math.abs(p+g)<.1&&Math.abs(c+f+x-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let y=(c+1)/2,_=(f+1)/2,b=(x+1)/2,w=(h+u)/4,T=(d+m)/4,R=(p+g)/4;return y>_&&y>b?y<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(y),s=w/i,r=T/i):_>b?_<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(_),i=w/s,r=R/s):b<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(b),i=T/r,s=R/r),this.set(i,s,r,e),this}let v=Math.sqrt((g-p)*(g-p)+(d-m)*(d-m)+(u-h)*(u-h));return Math.abs(v)<.001&&(v=1),this.x=(g-p)/v,this.y=(d-m)/v,this.z=(u-h)/v,this.w=Math.acos((c+f+x-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=nt(this.x,t.x,e.x),this.y=nt(this.y,t.y,e.y),this.z=nt(this.z,t.z,e.z),this.w=nt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=nt(this.x,t,e),this.y=nt(this.y,t,e),this.z=nt(this.z,t,e),this.w=nt(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(nt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var Pt=class n{static{this.prototype.isMatrix4=!0}constructor(t,e,i,s,r,o,a,l,c,h,d,u,f,p,m,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,l,c,h,d,u,f,p,m,g)}set(t,e,i,s,r,o,a,l,c,h,d,u,f,p,m,g){let x=this.elements;return x[0]=t,x[4]=e,x[8]=i,x[12]=s,x[1]=r,x[5]=o,x[9]=a,x[13]=l,x[2]=c,x[6]=h,x[10]=d,x[14]=u,x[3]=f,x[7]=p,x[11]=m,x[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,s=1/Ae.setFromMatrixColumn(t,0).length(),r=1/Ae.setFromMatrixColumn(t,1).length(),o=1/Ae.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,s=t.y,r=t.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){let u=o*h,f=o*d,p=a*h,m=a*d;e[0]=l*h,e[4]=-l*d,e[8]=c,e[1]=f+p*c,e[5]=u-m*c,e[9]=-a*l,e[2]=m-u*c,e[6]=p+f*c,e[10]=o*l}else if(t.order==="YXZ"){let u=l*h,f=l*d,p=c*h,m=c*d;e[0]=u+m*a,e[4]=p*a-f,e[8]=o*c,e[1]=o*d,e[5]=o*h,e[9]=-a,e[2]=f*a-p,e[6]=m+u*a,e[10]=o*l}else if(t.order==="ZXY"){let u=l*h,f=l*d,p=c*h,m=c*d;e[0]=u-m*a,e[4]=-o*d,e[8]=p+f*a,e[1]=f+p*a,e[5]=o*h,e[9]=m-u*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let u=o*h,f=o*d,p=a*h,m=a*d;e[0]=l*h,e[4]=p*c-f,e[8]=u*c+m,e[1]=l*d,e[5]=m*c+u,e[9]=f*c-p,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let u=o*l,f=o*c,p=a*l,m=a*c;e[0]=l*h,e[4]=m-u*d,e[8]=p*d+f,e[1]=d,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=f*d+p,e[10]=u-m*d}else if(t.order==="XZY"){let u=o*l,f=o*c,p=a*l,m=a*c;e[0]=l*h,e[4]=-d,e[8]=c*h,e[1]=u*d+m,e[5]=o*h,e[9]=f*d-p,e[2]=p*d-f,e[6]=a*h,e[10]=m*d+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(ir,t,sr)}lookAt(t,e,i){let s=this.elements;return Ut.subVectors(t,e),Ut.lengthSq()===0&&(Ut.z=1),Ut.normalize(),se.crossVectors(i,Ut),se.lengthSq()===0&&(Math.abs(i.z)===1?Ut.x+=1e-4:Ut.z+=1e-4,Ut.normalize(),se.crossVectors(i,Ut)),se.normalize(),sn.crossVectors(Ut,se),s[0]=se.x,s[4]=sn.x,s[8]=Ut.x,s[1]=se.y,s[5]=sn.y,s[9]=Ut.y,s[2]=se.z,s[6]=sn.z,s[10]=Ut.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],h=i[1],d=i[5],u=i[9],f=i[13],p=i[2],m=i[6],g=i[10],x=i[14],v=i[3],y=i[7],_=i[11],b=i[15],w=s[0],T=s[4],R=s[8],S=s[12],L=s[1],E=s[5],I=s[9],z=s[13],A=s[2],M=s[6],P=s[10],D=s[14],H=s[3],q=s[7],U=s[11],Z=s[15];return r[0]=o*w+a*L+l*A+c*H,r[4]=o*T+a*E+l*M+c*q,r[8]=o*R+a*I+l*P+c*U,r[12]=o*S+a*z+l*D+c*Z,r[1]=h*w+d*L+u*A+f*H,r[5]=h*T+d*E+u*M+f*q,r[9]=h*R+d*I+u*P+f*U,r[13]=h*S+d*z+u*D+f*Z,r[2]=p*w+m*L+g*A+x*H,r[6]=p*T+m*E+g*M+x*q,r[10]=p*R+m*I+g*P+x*U,r[14]=p*S+m*z+g*D+x*Z,r[3]=v*w+y*L+_*A+b*H,r[7]=v*T+y*E+_*M+b*q,r[11]=v*R+y*I+_*P+b*U,r[15]=v*S+y*z+_*D+b*Z,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],d=t[6],u=t[10],f=t[14],p=t[3],m=t[7],g=t[11],x=t[15],v=l*f-c*u,y=a*f-c*d,_=a*u-l*d,b=o*f-c*h,w=o*u-l*h,T=o*d-a*h;return e*(m*v-g*y+x*_)-i*(p*v-g*b+x*w)+s*(p*y-m*b+x*T)-r*(p*_-m*w+g*T)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],s=t[8],r=t[1],o=t[5],a=t[9],l=t[2],c=t[6],h=t[10];return e*(o*h-a*c)-i*(r*h-a*l)+s*(r*c-o*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],d=t[9],u=t[10],f=t[11],p=t[12],m=t[13],g=t[14],x=t[15],v=e*a-i*o,y=e*l-s*o,_=e*c-r*o,b=i*l-s*a,w=i*c-r*a,T=s*c-r*l,R=h*m-d*p,S=h*g-u*p,L=h*x-f*p,E=d*g-u*m,I=d*x-f*m,z=u*x-f*g,A=v*z-y*I+_*E+b*L-w*S+T*R;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let M=1/A;return t[0]=(a*z-l*I+c*E)*M,t[1]=(s*I-i*z-r*E)*M,t[2]=(m*T-g*w+x*b)*M,t[3]=(u*w-d*T-f*b)*M,t[4]=(l*L-o*z-c*S)*M,t[5]=(e*z-s*L+r*S)*M,t[6]=(g*_-p*T-x*y)*M,t[7]=(h*T-u*_+f*y)*M,t[8]=(o*I-a*L+c*R)*M,t[9]=(i*L-e*I-r*R)*M,t[10]=(p*w-m*_+x*v)*M,t[11]=(d*_-h*w-f*v)*M,t[12]=(a*S-o*E-l*R)*M,t[13]=(e*E-i*S+s*R)*M,t[14]=(m*y-p*b-g*v)*M,t[15]=(h*b-d*y+u*v)*M,this}scale(t){let e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),s=Math.sin(e),r=1-i,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+i,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+i,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,o){return this.set(1,i,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){let s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,d=a+a,u=r*c,f=r*h,p=r*d,m=o*h,g=o*d,x=a*d,v=l*c,y=l*h,_=l*d,b=i.x,w=i.y,T=i.z;return s[0]=(1-(m+x))*b,s[1]=(f+_)*b,s[2]=(p-y)*b,s[3]=0,s[4]=(f-_)*w,s[5]=(1-(u+x))*w,s[6]=(g+v)*w,s[7]=0,s[8]=(p+y)*T,s[9]=(g-v)*T,s[10]=(1-(u+m))*T,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let o=Ae.set(s[0],s[1],s[2]).length(),a=Ae.set(s[4],s[5],s[6]).length(),l=Ae.set(s[8],s[9],s[10]).length();r<0&&(o=-o),Wt.copy(this);let c=1/o,h=1/a,d=1/l;return Wt.elements[0]*=c,Wt.elements[1]*=c,Wt.elements[2]*=c,Wt.elements[4]*=h,Wt.elements[5]*=h,Wt.elements[6]*=h,Wt.elements[8]*=d,Wt.elements[9]*=d,Wt.elements[10]*=d,e.setFromRotationMatrix(Wt),i.x=o,i.y=a,i.z=l,this}makePerspective(t,e,i,s,r,o,a=qe,l=!1){let c=this.elements,h=2*r/(e-t),d=2*r/(i-s),u=(e+t)/(e-t),f=(i+s)/(i-s),p,m;if(l)p=r/(o-r),m=o*r/(o-r);else if(a===qe)p=-(o+r)/(o-r),m=-2*o*r/(o-r);else if(a===gi)p=-o/(o-r),m=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=d,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,s,r,o,a=qe,l=!1){let c=this.elements,h=2/(e-t),d=2/(i-s),u=-(e+t)/(e-t),f=-(i+s)/(i-s),p,m;if(l)p=1/(o-r),m=o/(o-r);else if(a===qe)p=-2/(o-r),m=-(o+r)/(o-r);else if(a===gi)p=-1/(o-r),m=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=d,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},Ae=new O,Wt=new Pt,ir=new O(0,0,0),sr=new O(1,1,1),se=new O,sn=new O,Ut=new O,ji=new Pt,ts=new Ht,le=class n{constructor(t=0,e=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],d=s[2],u=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(nt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-nt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(nt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-nt(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(nt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-nt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:At("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return ji.makeRotationFromQuaternion(t),this.setFromRotationMatrix(ji,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return ts.setFromEuler(this),this.setFromQuaternion(ts,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};le.DEFAULT_ORDER="XYZ";var Mn=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},rr=0,es=new O,Te=new Ht,ee=new Pt,rn=new O,Ve=new O,or=new O,ar=new Ht,ns=new O(1,0,0),is=new O(0,1,0),ss=new O(0,0,1),rs={type:"added"},lr={type:"removed"},Ee={type:"childadded",child:null},Yn={type:"childremoved",child:null},Zn=!0,Jn=!0,Ze=class n extends xe{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:rr++}),this.uuid=Fn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let t=new O,e=new le,i=new Ht,s=new O(1,1,1);function r(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Pt},normalMatrix:{value:new Q}}),this.matrix=new Pt,this.matrixWorld=new Pt,this.matrixAutoUpdate=Zn,this.matrixWorldAutoUpdate=Jn,this.matrixWorldNeedsUpdate=!1,this.layers=new Mn,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Te.setFromAxisAngle(t,e),this.quaternion.multiply(Te),this}rotateOnWorldAxis(t,e){return Te.setFromAxisAngle(t,e),this.quaternion.premultiply(Te),this}rotateX(t){return this.rotateOnAxis(ns,t)}rotateY(t){return this.rotateOnAxis(is,t)}rotateZ(t){return this.rotateOnAxis(ss,t)}translateOnAxis(t,e){return es.copy(t).applyQuaternion(this.quaternion),this.position.add(es.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(ns,t)}translateY(t){return this.translateOnAxis(is,t)}translateZ(t){return this.translateOnAxis(ss,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ee.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?rn.copy(t):rn.set(t,e,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Ve.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ee.lookAt(Ve,rn,this.up):ee.lookAt(rn,Ve,this.up),this.quaternion.setFromRotationMatrix(ee),s&&(ee.extractRotation(s.matrixWorld),Te.setFromRotationMatrix(ee),this.quaternion.premultiply(Te.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(gt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(rs),Ee.child=t,this.dispatchEvent(Ee),Ee.child=null):gt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(lr),Yn.child=t,this.dispatchEvent(Yn),Yn.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),ee.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),ee.multiply(t.parent.matrixWorld)),t.applyMatrix4(ee),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(rs),Ee.child=t,this.dispatchEvent(Ee),Ee.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){let o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ve,t,or),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ve,ar,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*s,r[13]+=i-r[1]*e-r[5]*i-r[9]*s,r[14]+=s-r[2]*e-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,i)}return i}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];r(t.shapes,d)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),d=o(t.shapes),u=o(t.skeletons),f=o(t.animations),p=o(t.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),d.length>0&&(i.shapes=d),u.length>0&&(i.skeletons=u),f.length>0&&(i.animations=f),p.length>0&&(i.nodes=p)}return i.object=s,i;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let s=t.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return ae('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Zn}static set DEFAULT_MATRIX_AUTO_UPDATE(t){ae('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Zn=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return ae('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Jn}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){ae('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Jn=t}};Ze.DEFAULT_UP=new O(0,1,0);var As={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},qt={h:0,s:0,l:0},me={h:0,s:0,l:0};function $n(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}var vt=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Gt){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Vt.colorSpaceToWorking(this,e),this}setRGB(t,e,i,s=Vt.workingColorSpace){return this.r=t,this.g=e,this.b=i,Vt.colorSpaceToWorking(this,s),this}setHSL(t,e,i,s=Vt.workingColorSpace){if(t=Ks(t,1),e=nt(e,0,1),i=nt(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,o=2*i-r;this.r=$n(o,r,t+1/3),this.g=$n(o,r,t),this.b=$n(o,r,t-1/3)}return Vt.colorSpaceToWorking(this,s),this}setStyle(t,e=Gt){function i(r){r!==void 0&&parseFloat(r)<1&&At("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:At("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);At("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Gt){let i=As[t.toLowerCase()];return i!==void 0?this.setHex(i,e):At("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ie(t.r),this.g=ie(t.g),this.b=ie(t.b),this}copyLinearToSRGB(t){return this.r=De(t.r),this.g=De(t.g),this.b=De(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Gt){return Vt.workingToColorSpace(It.copy(this),t),Math.round(nt(It.r*255,0,255))*65536+Math.round(nt(It.g*255,0,255))*256+Math.round(nt(It.b*255,0,255))}getHexString(t=Gt){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Vt.workingColorSpace){Vt.workingToColorSpace(It.copy(this),e);let i=It.r,s=It.g,r=It.b,o=Math.max(i,s,r),a=Math.min(i,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let d=o-a;switch(c=h<=.5?d/(o+a):d/(2-o-a),o){case i:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-i)/d+2;break;case r:l=(i-s)/d+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Vt.workingColorSpace){return Vt.workingToColorSpace(It.copy(this),e),t.r=It.r,t.g=It.g,t.b=It.b,t}getStyle(t=Gt){Vt.workingToColorSpace(It.copy(this),t);let e=It.r,i=It.g,s=It.b;return t!==Gt?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(qt),this.setHSL(qt.h+t,qt.s+e,qt.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(qt),t.getHSL(me),qt.s===0&&(qt.h=me.h),me.s===0&&(me.h=qt.h);let i=Hn(qt.h,me.h,e),s=Hn(qt.s,me.s,e),r=Hn(qt.l,me.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},It=new vt;vt.NAMES=As;var ce=class{constructor(t=new O(1/0,1/0,1/0),e=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Xt.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Xt.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=Xt.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Xt):Xt.fromBufferAttribute(r,o),Xt.applyMatrix4(t.matrixWorld),this.expandByPoint(Xt);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),on.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),on.copy(i.boundingBox)),on.applyMatrix4(t.matrixWorld),this.union(on)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,Xt),Xt.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(Ge),an.subVectors(this.max,Ge),Re.subVectors(t.a,Ge),Ce.subVectors(t.b,Ge),Ie.subVectors(t.c,Ge),!Kn(cr,Re,Ce,Ie,an)))return!1;re.subVectors(Ce,Re),oe.subVectors(Ie,Ce),ge.subVectors(Re,Ie);let e=[0,-re.z,re.y,0,-oe.z,oe.y,0,-ge.z,ge.y,re.z,0,-re.x,oe.z,0,-oe.x,ge.z,0,-ge.x,-re.y,re.x,0,-oe.y,oe.x,0,-ge.y,ge.x,0];return Kn(e,Re,Ce,Ie,an)?(ln.crossVectors(re,oe),e=[ln.x,ln.y,ln.z],Kn(e,Re,Ce,Ie,an)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Xt).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Xt).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ne[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ne[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ne[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ne[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ne[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ne[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ne[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ne[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ne),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},ne=[new O,new O,new O,new O,new O,new O,new O,new O],Xt=new O,on=new ce,Re=new O,Ce=new O,Ie=new O,re=new O,oe=new O,ge=new O,Ge=new O,an=new O,ln=new O,_e=new O,cr=[1,0,0,0,1,0,0,0,1];function Kn(n,t,e,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){_e.fromArray(n,r);let a=s.x*Math.abs(_e.x)+s.y*Math.abs(_e.y)+s.z*Math.abs(_e.z),l=t.dot(_e),c=e.dot(_e),h=i.dot(_e);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var yt=new O,cn=new St,hr=0,Lt=class extends xe{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:hr++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Ss,this.updateRanges=[],this.gpuType=bs,this.version=0,this._normalizationScale=t!==void 0?Di(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)cn.fromBufferAttribute(this,e),cn.applyMatrix3(t),this.setXY(e,cn.x,cn.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)yt.fromBufferAttribute(this,e),yt.applyMatrix3(t),this.setXYZ(e,yt.x,yt.y,yt.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)yt.fromBufferAttribute(this,e),yt.applyMatrix4(t),this.setXYZ(e,yt.x,yt.y,yt.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)yt.fromBufferAttribute(this,e),yt.applyNormalMatrix(t),this.setXYZ(e,yt.x,yt.y,yt.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)yt.fromBufferAttribute(this,e),yt.transformDirection(t),this.setXYZ(e,yt.x,yt.y,yt.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Qs(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):js(t,this.array)}};var Sn=class extends Lt{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var wn=class extends Lt{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var ye=class extends Lt{constructor(t,e,i){super(new Float32Array(t),e,i)}},ur=new ce,He=new O,Qn=new O,An=class{constructor(t=new O,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):ur.setFromPoints(t).getCenter(i);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;He.subVectors(t,this.center);let e=He.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(He,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Qn.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(He.copy(t.center).add(Qn)),this.expandByPoint(He.copy(t.center).sub(Qn))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},dr=0,zt=new Pt,jn=new Ze,Pe=new O,Ft=new ce,ke=new ce,Kt=new O,hn=new O,un=new O,Je=class n extends xe{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:dr++}),this.uuid=Fn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Xs(t)?wn:Sn)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Q().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return zt.makeRotationFromQuaternion(t),this.applyMatrix4(zt),this}rotateX(t){return zt.makeRotationX(t),this.applyMatrix4(zt),this}rotateY(t){return zt.makeRotationY(t),this.applyMatrix4(zt),this}rotateZ(t){return zt.makeRotationZ(t),this.applyMatrix4(zt),this}translate(t,e,i){return zt.makeTranslation(t,e,i),this.applyMatrix4(zt),this}scale(t,e,i){return zt.makeScale(t,e,i),this.applyMatrix4(zt),this}lookAt(t){return jn.lookAt(t),jn.updateMatrix(),this.applyMatrix4(jn.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Pe).negate(),this.translate(Pe.x,Pe.y,Pe.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ye(i,3))}else{let i=Math.min(t.length,e.count);for(let s=0;s<i;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&At("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ce);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){gt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){let r=e[i];Ft.setFromBufferAttribute(r),this.morphTargetsRelative?(hn.addVectors(this.boundingBox.min,Ft.min),un.addVectors(this.boundingBox.max,Ft.max),this.boundingBox.expandByPoint(hn),this.boundingBox.expandByPoint(un)):(this.boundingBox.expandByPoint(Ft.min),this.boundingBox.expandByPoint(Ft.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&gt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new An);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){gt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(t){let i=this.boundingSphere.center;if(Ft.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];ke.setFromBufferAttribute(a),this.morphTargetsRelative?(hn.addVectors(Ft.min,ke.min),un.addVectors(Ft.max,ke.max),Ft.expandByPoint(hn),Ft.expandByPoint(un)):(Ft.expandByPoint(ke.min),Ft.expandByPoint(ke.max))}Ft.getCenter(i);let s=0;for(let r=0,o=t.count;r<o;r++)Kt.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(Kt));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Kt.fromBufferAttribute(a,c),l&&(Pe.fromBufferAttribute(t,c),Kt.add(Pe)),s=Math.max(s,i.distanceToSquared(Kt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&gt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){gt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,s=e.normal,r=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==i.count)&&(o=new Lt(new Float32Array(4*i.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(i.count);for(let S=0;S<i.count;S++)a[S]=new O,l[S]=new O;let h=new O,d=new O,u=new O,f=new St,p=new St,m=new St,g=new O,x=new O;function v(S,L,E){c[S]=c[L]=c[E]=1,h.fromBufferAttribute(i,S),d.fromBufferAttribute(i,L),u.fromBufferAttribute(i,E),f.fromBufferAttribute(r,S),p.fromBufferAttribute(r,L),m.fromBufferAttribute(r,E),d.sub(h),u.sub(h),p.sub(f),m.sub(f);let I=1/(p.x*m.y-m.x*p.y);isFinite(I)&&(g.copy(d).multiplyScalar(m.y).addScaledVector(u,-p.y).multiplyScalar(I),x.copy(u).multiplyScalar(p.x).addScaledVector(d,-m.x).multiplyScalar(I),a[S].add(g),a[L].add(g),a[E].add(g),l[S].add(x),l[L].add(x),l[E].add(x))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let S=0,L=y.length;S<L;++S){let E=y[S],I=E.start,z=E.count;for(let A=I,M=Math.min(t.count,I+z);A<M;A+=3)v(t.getX(A+0),t.getX(A+1),t.getX(A+2))}let _=new O,b=new O,w=new O,T=new O;function R(S){w.fromBufferAttribute(s,S),T.copy(w);let L=a[S];_.copy(L),_.sub(w.multiplyScalar(w.dot(L))).normalize(),_.lengthSq()===0&&(Math.abs(T.x)<.9?_.set(1,0,0):_.set(0,1,0),_.crossVectors(T,_).normalize()),b.crossVectors(T,L);let I=b.dot(l[S])<0?-1:1;o.setXYZW(S,_.x,_.y,_.z,I)}for(let S=0,L=i.count;S<L;++S)c[S]&&R(S);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new Lt(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let u=0,f=i.count;u<f;u++)i.setXYZ(u,0,0,0);let s=new O,r=new O,o=new O,a=new O,l=new O,c=new O,h=new O,d=new O;if(t)for(let u=0,f=t.count;u<f;u+=3){let p=t.getX(u+0),m=t.getX(u+1),g=t.getX(u+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,m),o.fromBufferAttribute(e,g),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),a.fromBufferAttribute(i,p),l.fromBufferAttribute(i,m),c.fromBufferAttribute(i,g),a.add(h),l.add(h),c.add(h),i.setXYZ(p,a.x,a.y,a.z),i.setXYZ(m,l.x,l.y,l.z),i.setXYZ(g,c.x,c.y,c.z)}else for(let u=0,f=e.count;u<f;u+=3)s.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),o.fromBufferAttribute(e,u+2),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),i.setXYZ(u+0,h.x,h.y,h.z),i.setXYZ(u+1,h.x,h.y,h.z),i.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Kt.fromBufferAttribute(t,e),Kt.normalize(),t.setXYZ(e,Kt.x,Kt.y,Kt.z)}toNonIndexed(){function t(a,l){let c=a.array,h=a.itemSize,d=a.normalized,u=new c.constructor(l.length*h),f=0,p=0;for(let m=0,g=l.length;m<g;m++){a.isInterleavedBufferAttribute?f=l[m]*a.data.stride+a.offset:f=l[m]*h;for(let x=0;x<h;x++)u[p++]=c[f++]}return new Lt(u,h,d)}if(this.index===null)return At("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new n,i=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=t(l,i);e.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,d=c.length;h<d;h++){let u=c[h],f=t(u,i);l.push(f)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){let f=c[d];h.push(f.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],d=r[c];for(let u=0,f=d.length;u<f;u++)h.push(d[u].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,h=o.length;c<h;c++){let d=o[c];this.addGroup(d.start,d.count,d.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};function fr(n,t,e=2){let i=t&&t.length,s=i?t[0]*e:n.length,r=Ts(n,0,s,e,!0),o=[];if(!r||r.next===r.prev)return o;let a,l,c;if(i&&(r=xr(n,t,r,e)),n.length>80*e){a=n[0],l=n[1];let h=a,d=l;for(let u=e;u<s;u+=e){let f=n[u],p=n[u+1];f<a&&(a=f),p<l&&(l=p),f>h&&(h=f),p>d&&(d=p)}c=Math.max(h-a,d-l),c=c!==0?32767/c:0}return $e(r,o,e,a,l,c,0),o}function Ts(n,t,e,i,s){let r;if(s===Cr(n,t,e,i)>0)for(let o=t;o<e;o+=i)r=os(o/i|0,n[o],n[o+1],r);else for(let o=e-i;o>=t;o-=i)r=os(o/i|0,n[o],n[o+1],r);return r&&Ue(r,r.next)&&(Qe(r),r=r.next),r}function ve(n,t){if(!n)return n;t||(t=n);let e=n,i;do if(i=!1,!e.steiner&&(Ue(e,e.next)||_t(e.prev,e,e.next)===0)){if(Qe(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function $e(n,t,e,i,s,r,o){if(!n)return;!o&&r&&Sr(n,i,s,r);let a=n;for(;n.prev!==n.next;){let l=n.prev,c=n.next;if(r?mr(n,i,s,r):pr(n)){t.push(l.i,n.i,c.i),Qe(n),n=c.next,a=c.next;continue}if(n=c,n===a){o?o===1?(n=gr(ve(n),t),$e(n,t,e,i,s,r,2)):o===2&&_r(n,t,e,i,s,r):$e(ve(n),t,e,i,s,r,1);break}}}function pr(n){let t=n.prev,e=n,i=n.next;if(_t(t,e,i)>=0)return!1;let s=t.x,r=e.x,o=i.x,a=t.y,l=e.y,c=i.y,h=Math.min(s,r,o),d=Math.min(a,l,c),u=Math.max(s,r,o),f=Math.max(a,l,c),p=i.next;for(;p!==t;){if(p.x>=h&&p.x<=u&&p.y>=d&&p.y<=f&&Xe(s,a,r,l,o,c,p.x,p.y)&&_t(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function mr(n,t,e,i){let s=n.prev,r=n,o=n.next;if(_t(s,r,o)>=0)return!1;let a=s.x,l=r.x,c=o.x,h=s.y,d=r.y,u=o.y,f=Math.min(a,l,c),p=Math.min(h,d,u),m=Math.max(a,l,c),g=Math.max(h,d,u),x=yi(f,p,t,e,i),v=yi(m,g,t,e,i),y=n.prevZ,_=n.nextZ;for(;y&&y.z>=x&&_&&_.z<=v;){if(y.x>=f&&y.x<=m&&y.y>=p&&y.y<=g&&y!==s&&y!==o&&Xe(a,h,l,d,c,u,y.x,y.y)&&_t(y.prev,y,y.next)>=0||(y=y.prevZ,_.x>=f&&_.x<=m&&_.y>=p&&_.y<=g&&_!==s&&_!==o&&Xe(a,h,l,d,c,u,_.x,_.y)&&_t(_.prev,_,_.next)>=0))return!1;_=_.nextZ}for(;y&&y.z>=x;){if(y.x>=f&&y.x<=m&&y.y>=p&&y.y<=g&&y!==s&&y!==o&&Xe(a,h,l,d,c,u,y.x,y.y)&&_t(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;_&&_.z<=v;){if(_.x>=f&&_.x<=m&&_.y>=p&&_.y<=g&&_!==s&&_!==o&&Xe(a,h,l,d,c,u,_.x,_.y)&&_t(_.prev,_,_.next)>=0)return!1;_=_.nextZ}return!0}function gr(n,t){let e=n;do{let i=e.prev,s=e.next.next;!Ue(i,s)&&Rs(i,e,e.next,s)&&Ke(i,s)&&Ke(s,i)&&(t.push(i.i,e.i,s.i),Qe(e),Qe(e.next),e=n=s),e=e.next}while(e!==n);return ve(e)}function _r(n,t,e,i,s,r){let o=n;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&Tr(o,a)){let l=Cs(o,a);o=ve(o,o.next),l=ve(l,l.next),$e(o,t,e,i,s,r,0),$e(l,t,e,i,s,r,0);return}a=a.next}o=o.next}while(o!==n)}function xr(n,t,e,i){let s=[];for(let r=0,o=t.length;r<o;r++){let a=t[r]*i,l=r<o-1?t[r+1]*i:n.length,c=Ts(n,a,l,i,!1);c===c.next&&(c.steiner=!0),s.push(Ar(c))}s.sort(yr);for(let r=0;r<s.length;r++)e=vr(s[r],e);return e}function yr(n,t){let e=n.x-t.x;if(e===0&&(e=n.y-t.y,e===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=i-s}return e}function vr(n,t){let e=br(n,t);if(!e)return t;let i=Cs(e,n);return ve(i,i.next),ve(e,e.next)}function br(n,t){let e=t,i=n.x,s=n.y,r=-1/0,o;if(Ue(n,e))return e;do{if(Ue(n,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let d=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(d<=i&&d>r&&(r=d,o=e.x<e.next.x?e:e.next,d===i))return o}e=e.next}while(e!==t);if(!o)return null;let a=o,l=o.x,c=o.y,h=1/0;e=o;do{if(i>=e.x&&e.x>=l&&i!==e.x&&Es(s<c?i:r,s,l,c,s<c?r:i,s,e.x,e.y)){let d=Math.abs(s-e.y)/(i-e.x);Ke(e,n)&&(d<h||d===h&&(e.x>o.x||e.x===o.x&&Mr(o,e)))&&(o=e,h=d)}e=e.next}while(e!==a);return o}function Mr(n,t){return _t(n.prev,n,t.prev)<0&&_t(t.next,n,n.next)<0}function Sr(n,t,e,i){let s=n;do s.z===0&&(s.z=yi(s.x,s.y,t,e,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,wr(s)}function wr(n){let t,e=1;do{let i=n,s;n=null;let r=null;for(t=0;i;){t++;let o=i,a=0;for(let c=0;c<e&&(a++,o=o.nextZ,!!o);c++);let l=e;for(;a>0||l>0&&o;)a!==0&&(l===0||!o||i.z<=o.z)?(s=i,i=i.nextZ,a--):(s=o,o=o.nextZ,l--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;i=o}r.nextZ=null,e*=2}while(t>1);return n}function yi(n,t,e,i,s){return n=(n-e)*s|0,t=(t-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,n|t<<1}function Ar(n){let t=n,e=n;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==n);return e}function Es(n,t,e,i,s,r,o,a){return(s-o)*(t-a)>=(n-o)*(r-a)&&(n-o)*(i-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(i-a)}function Xe(n,t,e,i,s,r,o,a){return!(n===o&&t===a)&&Es(n,t,e,i,s,r,o,a)}function Tr(n,t){return n.next.i!==t.i&&n.prev.i!==t.i&&!Er(n,t)&&(Ke(n,t)&&Ke(t,n)&&Rr(n,t)&&(_t(n.prev,n,t.prev)||_t(n,t.prev,t))||Ue(n,t)&&_t(n.prev,n,n.next)>0&&_t(t.prev,t,t.next)>0)}function _t(n,t,e){return(t.y-n.y)*(e.x-t.x)-(t.x-n.x)*(e.y-t.y)}function Ue(n,t){return n.x===t.x&&n.y===t.y}function Rs(n,t,e,i){let s=fn(_t(n,t,e)),r=fn(_t(n,t,i)),o=fn(_t(e,i,n)),a=fn(_t(e,i,t));return!!(s!==r&&o!==a||s===0&&dn(n,e,t)||r===0&&dn(n,i,t)||o===0&&dn(e,n,i)||a===0&&dn(e,t,i))}function dn(n,t,e){return t.x<=Math.max(n.x,e.x)&&t.x>=Math.min(n.x,e.x)&&t.y<=Math.max(n.y,e.y)&&t.y>=Math.min(n.y,e.y)}function fn(n){return n>0?1:n<0?-1:0}function Er(n,t){let e=n;do{if(e.i!==n.i&&e.next.i!==n.i&&e.i!==t.i&&e.next.i!==t.i&&Rs(e,e.next,n,t))return!0;e=e.next}while(e!==n);return!1}function Ke(n,t){return _t(n.prev,n,n.next)<0?_t(n,t,n.next)>=0&&_t(n,n.prev,t)>=0:_t(n,t,n.prev)<0||_t(n,n.next,t)<0}function Rr(n,t){let e=n,i=!1,s=(n.x+t.x)/2,r=(n.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==n);return i}function Cs(n,t){let e=vi(n.i,n.x,n.y),i=vi(t.i,t.x,t.y),s=n.next,r=t.prev;return n.next=t,t.prev=n,e.next=s,s.prev=e,i.next=e,e.prev=i,r.next=i,i.prev=r,i}function os(n,t,e,i){let s=vi(n,t,e);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function Qe(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function vi(n,t,e){return{i:n,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Cr(n,t,e,i){let s=0;for(let r=t,o=e-i;r<e;r+=i)s+=(n[o]-n[r])*(n[r+1]+n[o+1]),o=r;return s}var bi=class{static triangulate(t,e,i=2){return fr(t,e,i)}},be=class n{static area(t){let e=t.length,i=0;for(let s=e-1,r=0;r<e;s=r++)i+=t[s].x*t[r].y-t[r].x*t[s].y;return i*.5}static isClockWise(t){return n.area(t)<0}static triangulateShape(t,e){let i=[],s=[],r=[];as(t),ls(i,t);let o=t.length;e.forEach(as);for(let l=0;l<e.length;l++)s.push(o),o+=e[l].length,ls(i,e[l]);let a=bi.triangulate(i,s);for(let l=0;l<a.length;l+=3)r.push(a.slice(l,l+3));return r}};function as(n){let t=n.length;t>2&&n[t-1].equals(n[0])&&n.pop()}function ls(n,t){for(let e=0;e<t.length;e++)n.push(t[e].x),n.push(t[e].y)}function Is(n){let t={};for(let e in n){t[e]={};for(let i in n[e]){let s=n[e][i];if(cs(s))s.isRenderTargetTexture?(At("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone();else if(Array.isArray(s))if(cs(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();t[e][i]=r}else t[e][i]=s.slice();else t[e][i]=s}}return t}function Dt(n){let t={};for(let e=0;e<n.length;e++){let i=Is(n[e]);for(let s in i)t[s]=i[s]}return t}function cs(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function Le(n,t){return!n||n.constructor===t?n:typeof t.BYTES_PER_ELEMENT=="number"?new t(n):Array.prototype.slice.call(n)}function pn(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var he=class{constructor(t,e,i,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,s=e[i],r=e[i-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=i+2;;){if(s===void 0){if(t<r)break i;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=s,s=e[++i],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(i=2,r=a);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=e[--i-1],t>=r)break t}o=i,i=0;break e}break n}for(;i<o;){let a=i+o>>>1;t<e[a]?o=a:i=a+1}if(s=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=i[r+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Tn=class extends he{constructor(t,e,i,s){super(t,e,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:ui,endingEnd:ui}}intervalChanged_(t,e,i){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case di:r=t,a=2*e-i;break;case fi:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case di:o=t,l=2*i-e;break;case fi:o=1,l=i+s[1]-s[0];break;default:o=t-1,l=e}let c=(i-e)*.5,h=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,f=this._weightNext,p=(i-e)/(s-e),m=p*p,g=m*p,x=-u*g+2*u*m-u*p,v=(1+u)*g+(-1.5-2*u)*m+(-.5+u)*p+1,y=(-1-f)*g+(1.5+f)*m+.5*p,_=f*g-f*m;for(let b=0;b!==a;++b)r[b]=x*o[h+b]+v*o[c+b]+y*o[l+b]+_*o[d+b];return r}},En=class extends he{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=(i-e)/(s-e),d=1-h;for(let u=0;u!==a;++u)r[u]=o[c+u]*d+o[l+u]*h;return r}},Rn=class extends he{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Cn=class extends he{interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this.inTangents,d=this.outTangents;if(!h||!d){let p=(i-e)/(s-e),m=1-p;for(let g=0;g!==a;++g)r[g]=o[c+g]*m+o[l+g]*p;return r}let u=a*2,f=t-1;for(let p=0;p!==a;++p){let m=o[c+p],g=o[l+p],x=f*u+p*2,v=d[x],y=d[x+1],_=t*u+p*2,b=h[_],w=h[_+1],T=Pr(i,e,v,b,s);r[p]=Ps(T,m,y,w,g)}return r}};function Ps(n,t,e,i,s){let r=1-n;return r*r*r*t+3*r*r*n*e+3*r*n*n*i+n*n*n*s}function Ir(n,t,e,i,s){let r=1-n;return 3*r*r*(e-t)+6*r*n*(i-e)+3*n*n*(s-i)}function Pr(n,t,e,i,s){let r=(n-t)/(s-t);for(let o=0;o<8;o++){let a=Ps(r,t,e,i,s)-n;if(Math.abs(a)<1e-10)break;let l=Ir(r,t,e,i,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var Ot=class{constructor(t,e,i,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Le(e,this.TimeBufferType),this.values=Le(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:Le(t.times,Array),values:Le(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(i.interpolation=s),pn(t.settings)&&(i.settings={inTangents:Le(t.settings.inTangents,Array),outTangents:Le(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Rn(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new En(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Tn(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Cn(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Ye:e=this.InterpolantFactoryMethodDiscrete;break;case xn:e=this.InterpolantFactoryMethodLinear;break;case gn:e=this.InterpolantFactoryMethodSmooth;break;case hi:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return At("KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ye;case this.InterpolantFactoryMethodLinear:return xn;case this.InterpolantFactoryMethodSmooth:return gn;case this.InterpolantFactoryMethodBezier:return hi}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]+=t;pn(this.settings)&&(hs(this.settings.inTangents,t),hs(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]*=t;pn(this.settings)&&(us(this.settings.inTangents,t),us(this.settings.outTangents,t))}return this}trim(t,e){let i=this.times,s=i.length,r=0,o=s-1;for(;r!==s&&i[r]<t;)++r;for(;o!==-1&&i[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(gt("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,s=this.values,r=i.length;r===0&&(gt("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){gt("KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){gt("KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(s!==void 0&&Zs(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){gt("KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===gn,r=t.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=t[a],h=t[a+1];if(c!==h&&(a!==1||c!==t[0]))if(s)l=!0;else{let d=a*i,u=d-i,f=d+i;for(let p=0;p!==i;++p){let m=e[d+p];if(m!==e[u+p]||m!==e[f+p]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let d=a*i,u=o*i;for(let f=0;f!==i;++f)e[u+f]=e[d+f]}++o}}if(r>0){t[o]=t[r];for(let a=r*i,l=o*i,c=0;c!==i;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,s=new i(this.name,t,e);return s.createInterpolant=this.createInterpolant,pn(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function hs(n,t){for(let e=0,i=n.length;e!==i;e+=2)n[e]+=t}function us(n,t){for(let e=0,i=n.length;e!==i;e+=2)n[e]*=t}Ot.prototype.ValueTypeName="";Ot.prototype.TimeBufferType=Float32Array;Ot.prototype.ValueBufferType=Float32Array;Ot.prototype.DefaultInterpolation=xn;var ue=class extends Ot{constructor(t,e,i){super(t,e,i)}};ue.prototype.ValueTypeName="bool";ue.prototype.ValueBufferType=Array;ue.prototype.DefaultInterpolation=Ye;ue.prototype.InterpolantFactoryMethodLinear=void 0;ue.prototype.InterpolantFactoryMethodSmooth=void 0;var In=class extends Ot{constructor(t,e,i,s){super(t,e,i,s)}};In.prototype.ValueTypeName="color";var Pn=class extends Ot{constructor(t,e,i,s){super(t,e,i,s)}};Pn.prototype.ValueTypeName="number";var Ln=class extends he{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-e)/(s-e),c=t*a;for(let h=c+a;c!==h;c+=4)Ht.slerpFlat(r,0,o,c-a,o,c,l);return r}},je=class extends Ot{constructor(t,e,i,s){super(t,e,i,s)}InterpolantFactoryMethodLinear(t){return new Ln(this.times,this.values,this.getValueSize(),t)}};je.prototype.ValueTypeName="quaternion";je.prototype.InterpolantFactoryMethodSmooth=void 0;var de=class extends Ot{constructor(t,e,i){super(t,e,i)}};de.prototype.ValueTypeName="string";de.prototype.ValueBufferType=Array;de.prototype.DefaultInterpolation=Ye;de.prototype.InterpolantFactoryMethodLinear=void 0;de.prototype.InterpolantFactoryMethodSmooth=void 0;var Dn=class extends Ot{constructor(t,e,i,s){super(t,e,i,s)}};Dn.prototype.ValueTypeName="vector";var Nn=class{constructor(t,e,i){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=c.length;d<u;d+=2){let f=c[d],p=c[d+1];if(f.global&&(f.lastIndex=0),f.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Ls=new Nn,Un=class{constructor(t){this.manager=t!==void 0?t:Ls,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let i=this;return new Promise(function(s,r){i.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};Un.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ni="\\[\\]\\.:\\/",Lr=new RegExp("["+Ni+"]","g"),Ui="[^"+Ni+"]",Dr="[^"+Ni.replace("\\.","")+"]",Nr=/((?:WC+[\/:])*)/.source.replace("WC",Ui),Ur=/(WCOD+)?/.source.replace("WCOD",Dr),Fr=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Ui),Or=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Ui),Br=new RegExp("^"+Nr+Ur+Fr+Or+"$"),zr=["material","materials","bones","map"],mn=["__proto__","constructor","prototype"],Mi=class{constructor(t,e,i){let s=i||mt.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},mt=class n{constructor(t,e,i){this.path=e,this.parsedPath=i||n.parseTrackName(e),this.node=n.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new n.Composite(t,e,i):new n(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Lr,"")}static parseTrackName(t){let e=Br.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);zr.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let l=i(a.children);if(l)return l}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=n.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){At("PropertyBinding: No target node found for track: "+this.path+".");return}if(mn.includes(i)||mn.includes(e.objectIndex)||mn.includes(s)||mn.includes(r)){gt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){gt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){gt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){gt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){gt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){gt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){gt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){gt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[s];if(o===void 0){let c=e.nodeName;gt("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){gt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){gt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(o[r]===void 0){gt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};mt.Composite=Mi;mt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};mt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};mt.prototype.GetterByBindingType=[mt.prototype._getValue_direct,mt.prototype._getValue_array,mt.prototype._getValue_arrayElement,mt.prototype._getValue_toArray];mt.prototype.SetterByBindingTypeAndVersioning=[[mt.prototype._setValue_direct,mt.prototype._setValue_direct_setNeedsUpdate,mt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[mt.prototype._setValue_array,mt.prototype._setValue_array_setNeedsUpdate,mt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[mt.prototype._setValue_arrayElement,mt.prototype._setValue_arrayElement_setNeedsUpdate,mt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[mt.prototype._setValue_fromArray,mt.prototype._setValue_fromArray_setNeedsUpdate,mt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Gl=new Float32Array(1);var Si=class{static{this.prototype.isMatrix2=!0}constructor(t,e,i,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let i=0;i<4;i++)this.elements[i]=t[i+e];return this}set(t,e,i,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=i,r[3]=s,this}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?At("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");var Vr=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Gr=`#ifdef USE_ALPHAHASH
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
#endif`,Hr=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,kr=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Wr=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,qr=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Xr=`#ifdef USE_AOMAP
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
#endif`,Yr=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Zr=`#ifdef USE_BATCHING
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
#endif`,Jr=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,$r=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Kr=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Qr=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,jr=`#ifdef USE_IRIDESCENCE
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
#endif`,to=`#ifdef USE_BUMPMAP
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
#endif`,eo=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,no=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,io=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,so=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,ro=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,oo=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,ao=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,lo=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,co=`#define PI 3.141592653589793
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
} // validated`,ho=`vec3 transformedNormal = objectNormal;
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
#endif`,uo=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,fo=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,po=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,mo=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,go="gl_FragColor = linearToOutputTexel( gl_FragColor );",_o=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,xo=`#ifdef USE_ENVMAP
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
#endif`,yo=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,vo=`#ifdef USE_ENVMAP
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
#endif`,bo=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Mo=`#ifdef USE_ENVMAP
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
#endif`,So=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,wo=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Ao=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,To=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Eo=`#ifdef USE_GRADIENTMAP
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
}`,Ro=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Co=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Io=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Po=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Lo=`#ifdef USE_ANISOTROPY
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
#endif`,Do=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,No=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Uo=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Fo=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Oo=`PhysicalMaterial material;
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
#endif`,Bo=`uniform sampler2D dfgLUT;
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
}`,zo=`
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
#endif`,Vo=`#if defined( RE_IndirectDiffuse )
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
#endif`,Go=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Ho=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,ko=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Wo=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,qo=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Xo=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Yo=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Zo=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Jo=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,$o=`#if defined( USE_POINTS_UV )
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
#endif`,Ko=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Qo=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,jo=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,ta=`#if defined( USE_MORPHCOLORS )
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
#endif`,ea=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,na=`#ifdef USE_MORPHTARGETS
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
#endif`,ia=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,sa=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,ra=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,oa=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,aa=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,la=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,ca=`#ifdef USE_NORMALMAP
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
#endif`,ha=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,ua=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,da=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,fa=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,pa=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,ma=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,ga=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,_a=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,xa=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,ya=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,va=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,ba=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Ma=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Sa=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,wa=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Aa=`float getShadowMask() {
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
}`,Ta=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Ea=`#ifdef USE_SKINNING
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
#endif`,Ra=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Ca=`#ifdef USE_SKINNING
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
#endif`,Ia=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Pa=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,La=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Da=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Na=`#ifdef USE_TRANSMISSION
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
#endif`,Ua=`#ifdef USE_TRANSMISSION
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
#endif`,Fa=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Oa=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Ba=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,za=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Va=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Ga=`uniform sampler2D t2D;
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
}`,Ha=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ka=`uniform float backgroundBlurriness;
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
}`,Wa=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,qa=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Xa=`#include <common>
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
}`,Ya=`#if DEPTH_PACKING == 3200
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
}`,Za=`#define DISTANCE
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
}`,Ja=`#define DISTANCE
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
}`,$a=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Ka=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Qa=`uniform float scale;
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
}`,ja=`uniform vec3 diffuse;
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
}`,tl=`#include <common>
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
}`,el=`uniform vec3 diffuse;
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
}`,nl=`#define LAMBERT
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
}`,il=`#define LAMBERT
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
}`,sl=`#define MATCAP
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
}`,rl=`#define MATCAP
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
}`,ol=`#define NORMAL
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
}`,al=`#define NORMAL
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
}`,ll=`#define PHONG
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
}`,cl=`#define PHONG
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
}`,hl=`#define STANDARD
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
}`,ul=`#define STANDARD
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
}`,dl=`#define TOON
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
}`,fl=`#define TOON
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
}`,pl=`uniform float size;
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
}`,ml=`uniform vec3 diffuse;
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
}`,gl=`#include <common>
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
}`,_l=`uniform vec3 color;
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
}`,xl=`uniform float rotation;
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
}`,yl=`uniform vec3 diffuse;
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
}`,it={alphahash_fragment:Vr,alphahash_pars_fragment:Gr,alphamap_fragment:Hr,alphamap_pars_fragment:kr,alphatest_fragment:Wr,alphatest_pars_fragment:qr,aomap_fragment:Xr,aomap_pars_fragment:Yr,batching_pars_vertex:Zr,batching_vertex:Jr,begin_vertex:$r,beginnormal_vertex:Kr,bsdfs:Qr,iridescence_fragment:jr,bumpmap_pars_fragment:to,clipping_planes_fragment:eo,clipping_planes_pars_fragment:no,clipping_planes_pars_vertex:io,clipping_planes_vertex:so,color_fragment:ro,color_pars_fragment:oo,color_pars_vertex:ao,color_vertex:lo,common:co,defaultnormal_vertex:ho,displacementmap_pars_vertex:uo,displacementmap_vertex:fo,emissivemap_fragment:po,emissivemap_pars_fragment:mo,colorspace_fragment:go,colorspace_pars_fragment:_o,envmap_fragment:xo,envmap_common_pars_fragment:yo,envmap_pars_fragment:vo,envmap_pars_vertex:bo,envmap_physical_pars_fragment:Lo,envmap_vertex:Mo,fog_vertex:So,fog_pars_vertex:wo,fog_fragment:Ao,fog_pars_fragment:To,gradientmap_pars_fragment:Eo,lightmap_pars_fragment:Ro,lights_lambert_fragment:Co,lights_lambert_pars_fragment:Io,lights_pars_begin:Po,lights_toon_fragment:Do,lights_toon_pars_fragment:No,lights_phong_fragment:Uo,lights_phong_pars_fragment:Fo,lights_physical_fragment:Oo,lights_physical_pars_fragment:Bo,lights_fragment_begin:zo,lights_fragment_maps:Vo,lights_fragment_end:Go,lightprobes_pars_fragment:Ho,logdepthbuf_fragment:ko,logdepthbuf_pars_fragment:Wo,logdepthbuf_pars_vertex:qo,logdepthbuf_vertex:Xo,map_fragment:Yo,map_pars_fragment:Zo,map_particle_fragment:Jo,map_particle_pars_fragment:$o,metalnessmap_fragment:Ko,metalnessmap_pars_fragment:Qo,morphinstance_vertex:jo,morphcolor_vertex:ta,morphnormal_vertex:ea,morphtarget_pars_vertex:na,morphtarget_vertex:ia,normal_fragment_begin:sa,normal_fragment_maps:ra,normal_pars_fragment:oa,normal_pars_vertex:aa,normal_vertex:la,normalmap_pars_fragment:ca,clearcoat_normal_fragment_begin:ha,clearcoat_normal_fragment_maps:ua,clearcoat_pars_fragment:da,iridescence_pars_fragment:fa,opaque_fragment:pa,packing:ma,premultiplied_alpha_fragment:ga,project_vertex:_a,dithering_fragment:xa,dithering_pars_fragment:ya,roughnessmap_fragment:va,roughnessmap_pars_fragment:ba,shadowmap_pars_fragment:Ma,shadowmap_pars_vertex:Sa,shadowmap_vertex:wa,shadowmask_pars_fragment:Aa,skinbase_vertex:Ta,skinning_pars_vertex:Ea,skinning_vertex:Ra,skinnormal_vertex:Ca,specularmap_fragment:Ia,specularmap_pars_fragment:Pa,tonemapping_fragment:La,tonemapping_pars_fragment:Da,transmission_fragment:Na,transmission_pars_fragment:Ua,uv_pars_fragment:Fa,uv_pars_vertex:Oa,uv_vertex:Ba,worldpos_vertex:za,background_vert:Va,background_frag:Ga,backgroundCube_vert:Ha,backgroundCube_frag:ka,cube_vert:Wa,cube_frag:qa,depth_vert:Xa,depth_frag:Ya,distance_vert:Za,distance_frag:Ja,equirect_vert:$a,equirect_frag:Ka,linedashed_vert:Qa,linedashed_frag:ja,meshbasic_vert:tl,meshbasic_frag:el,meshlambert_vert:nl,meshlambert_frag:il,meshmatcap_vert:sl,meshmatcap_frag:rl,meshnormal_vert:ol,meshnormal_frag:al,meshphong_vert:ll,meshphong_frag:cl,meshphysical_vert:hl,meshphysical_frag:ul,meshtoon_vert:dl,meshtoon_frag:fl,points_vert:pl,points_frag:ml,shadow_vert:gl,shadow_frag:_l,sprite_vert:xl,sprite_frag:yl};var G={common:{diffuse:{value:new vt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Q},alphaMap:{value:null},alphaMapTransform:{value:new Q},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Q}},envmap:{envMap:{value:null},envMapRotation:{value:new Q},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Q}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Q}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Q},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Q},normalScale:{value:new St(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Q},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Q}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Q}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Q}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new vt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new vt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Q},alphaTest:{value:0},uvTransform:{value:new Q}},sprite:{diffuse:{value:new vt(16777215)},opacity:{value:1},center:{value:new St(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Q},alphaMap:{value:null},alphaMapTransform:{value:new Q},alphaTest:{value:0}}},Ds={basic:{uniforms:Dt([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.fog]),vertexShader:it.meshbasic_vert,fragmentShader:it.meshbasic_frag},lambert:{uniforms:Dt([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new vt(0)},envMapIntensity:{value:1}}]),vertexShader:it.meshlambert_vert,fragmentShader:it.meshlambert_frag},phong:{uniforms:Dt([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new vt(0)},specular:{value:new vt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:it.meshphong_vert,fragmentShader:it.meshphong_frag},standard:{uniforms:Dt([G.common,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.roughnessmap,G.metalnessmap,G.fog,G.lights,{emissive:{value:new vt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:it.meshphysical_vert,fragmentShader:it.meshphysical_frag},toon:{uniforms:Dt([G.common,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.gradientmap,G.fog,G.lights,{emissive:{value:new vt(0)}}]),vertexShader:it.meshtoon_vert,fragmentShader:it.meshtoon_frag},matcap:{uniforms:Dt([G.common,G.bumpmap,G.normalmap,G.displacementmap,G.fog,{matcap:{value:null}}]),vertexShader:it.meshmatcap_vert,fragmentShader:it.meshmatcap_frag},points:{uniforms:Dt([G.points,G.fog]),vertexShader:it.points_vert,fragmentShader:it.points_frag},dashed:{uniforms:Dt([G.common,G.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:it.linedashed_vert,fragmentShader:it.linedashed_frag},depth:{uniforms:Dt([G.common,G.displacementmap]),vertexShader:it.depth_vert,fragmentShader:it.depth_frag},normal:{uniforms:Dt([G.common,G.bumpmap,G.normalmap,G.displacementmap,{opacity:{value:1}}]),vertexShader:it.meshnormal_vert,fragmentShader:it.meshnormal_frag},sprite:{uniforms:Dt([G.sprite,G.fog]),vertexShader:it.sprite_vert,fragmentShader:it.sprite_frag},background:{uniforms:{uvTransform:{value:new Q},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:it.background_vert,fragmentShader:it.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Q}},vertexShader:it.backgroundCube_vert,fragmentShader:it.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:it.cube_vert,fragmentShader:it.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:it.equirect_vert,fragmentShader:it.equirect_frag},distance:{uniforms:Dt([G.common,G.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:it.distance_vert,fragmentShader:it.distance_frag},shadow:{uniforms:Dt([G.lights,G.fog,{color:{value:new vt(0)},opacity:{value:1}}]),vertexShader:it.shadow_vert,fragmentShader:it.shadow_frag}};Ds.physical={uniforms:Dt([Ds.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Q},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Q},clearcoatNormalScale:{value:new St(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Q},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Q},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Q},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Q},sheen:{value:0},sheenColor:{value:new vt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Q},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Q},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Q},transmissionSamplerSize:{value:new St},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Q},attenuationDistance:{value:0},attenuationColor:{value:new vt(0)},specularColor:{value:new vt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Q},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Q},anisotropyVector:{value:new St},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Q}}]),vertexShader:it.meshphysical_vert,fragmentShader:it.meshphysical_frag};var vl=new Q;vl.set(-1,0,0,0,1,0,0,0,1);var xp={[wi]:"LINEAR_TONE_MAPPING",[Ai]:"REINHARD_TONE_MAPPING",[Ti]:"CINEON_TONE_MAPPING",[Ei]:"ACES_FILMIC_TONE_MAPPING",[Ci]:"AGX_TONE_MAPPING",[Ii]:"NEUTRAL_TONE_MAPPING",[Ri]:"CUSTOM_TONE_MAPPING"};var yp=new Float32Array(16),vp=new Float32Array(9),bp=new Float32Array(4);var Mp={[wi]:"Linear",[Ai]:"Reinhard",[Ti]:"Cineon",[Ei]:"ACESFilmic",[Ci]:"AgX",[Ii]:"Neutral",[Ri]:"Custom"};var Sp={[ds]:"SHADOWMAP_TYPE_PCF",[fs]:"SHADOWMAP_TYPE_VSM"};var wp={[_s]:"ENVMAP_MODE_REFRACTION"};var Ap={[ps]:"ENVMAP_BLENDING_MULTIPLY",[ms]:"ENVMAP_BLENDING_MIX",[gs]:"ENVMAP_BLENDING_ADD"};var bl=new Q;bl.set(-1,0,0,0,1,0,0,0,1);var Tp=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);var{PI:st,sin:rt,cos:ot,abs:bt,min:N,max:V,sqrt:Fe,atan2:Oi,floor:Rp,ceil:Cp,sign:Ip,hypot:tt,pow:Nt,exp:Pp,round:Lp}=Math,Tt=st*2,Yt=(n,t=0,e=1)=>n<t?t:n>e?e:n,K=(n,t,e)=>n+(t-n)*e;var Ns=new Map;function Bi(n){let t=Ns.get(n);return t||(t=new vt(n),Ns.set(n,t)),t}var Us=120,Ml=10,Sl=5,wl=11,Dp=Us/2-Ml-Sl,Np=(wl-1)/2*Us;var Bt=O,Bp=new Pt,zp=new Ht,Vp=new le,Me=class{constructor(){this.p=[],this.n=[],this.c=[],this.a=[],this.st=[new Pt],this.nm=new Q,this.col=Bi("#ffffff"),this.paint=0,this.em=0,this.ro=.6,this.me=0,this.flip=!1,this.limb=0}get M(){return this.st[this.st.length-1]}push(t=0,e=0,i=0,s=0,r=0,o=0,a=1,l=a,c=a){let h=new Pt().compose(new Bt(t,e,i),new Ht().setFromEuler(new le(s,r,o,"YXZ")),new Bt(a,l,c));return this.pushM(h)}pushM(t){return this.st.push(this.M.clone().multiply(t)),this._upd(),this}pop(){return this.st.pop(),this._upd(),this}_upd(){this.nm.getNormalMatrix(this.M),this.flip=this.M.determinant()<0}set(t,e=0,i=.6,s=0,r=0){return this.col=Bi(t),this.em=e,this.ro=i,this.me=s,this.paint=r,this}vtx(t,e,i,s,r,o,a){let l=this.M.elements,c=this.nm.elements;this.p.push(l[0]*t+l[4]*e+l[8]*i+l[12],l[1]*t+l[5]*e+l[9]*i+l[13],l[2]*t+l[6]*e+l[10]*i+l[14]);let h=c[0]*s+c[3]*r+c[6]*o,d=c[1]*s+c[4]*r+c[7]*o,u=c[2]*s+c[5]*r+c[8]*o,f=tt(h,d,u)||1;this.n.push(h/f,d/f,u/f),this.l&&this.l.push(this.limb),this.t&&this.t.push(this.tu??-1,this.tv??-1);let p=a||this.col;this.c.push(p.r,p.g,p.b),this.a.push(this.paint,this.em,this.ro,this.me)}tri(t,e,i,s,r,o,a,l,c){if(!s){let h=e[0]-t[0],d=e[1]-t[1],u=e[2]-t[2],f=i[0]-t[0],p=i[1]-t[1],m=i[2]-t[2];s=r=o=[d*m-u*p,u*f-h*m,h*p-d*f]}if(this.flip){let h=e;e=i,i=h,h=r,r=o,o=h,h=l,l=c,c=h}return this.vtx(t[0],t[1],t[2],s[0],s[1],s[2],a),this.vtx(e[0],e[1],e[2],r[0],r[1],r[2],l||a),this.vtx(i[0],i[1],i[2],o[0],o[1],o[2],c||a),this}quad(t,e,i,s){return this.tri(t,e,i),this.tri(t,i,s),this}dquad(t,e,i,s){return this.quad(t,e,i,s),this.quad(s,i,e,t),this}box(t,e,i,s=0,r=0,o=0,a={}){let l=t/2,c=i/2,h=(a.tx??1)*l,d=(a.tz??1)*c,u=a.sx||0,f=a.sz||0,p=[[s-l,r,o-c],[s+l,r,o-c],[s+l,r,o+c],[s-l,r,o+c],[s-h+u,r+e,o-d+f],[s+h+u,r+e,o-d+f],[s+h+u,r+e,o+d+f],[s-h+u,r+e,o+d+f]];return this.quad(p[4],p[7],p[6],p[5]),a.nob||this.quad(p[0],p[1],p[2],p[3]),this.quad(p[3],p[2],p[6],p[7]),this.quad(p[1],p[0],p[4],p[5]),this.quad(p[2],p[1],p[5],p[6]),this.quad(p[0],p[3],p[7],p[4]),this}cbox(t,e,i,s=0,r=0,o=0){return this.box(t,e,i,s,r-e/2,o)}cyl(t,e,i,s=10,r=0,o=0,a=0,l={}){let c=l.a0||0,h=l.arc||Tt,d=!l.flat;for(let u=0;u<s;u++){let f=c+h*u/s,p=c+h*(u+1)/s,m=ot(f),g=rt(f),x=ot(p),v=rt(p),y=(t-e)/i,_=[r+m*t,o,a+g*t],b=[r+x*t,o,a+v*t],w=[r+x*e,o+i,a+v*e],T=[r+m*e,o+i,a+g*e];if(d){let R=[m,y,g],S=[x,y,v];t>1e-4&&this.tri(_,w,b,R,S,S),e>1e-4&&this.tri(_,T,w,R,R,S)}else this.tri(_,w,b),this.tri(_,T,w);l.open||(e>1e-4&&this.tri([r,o+i,a],w,T),t>1e-4&&this.tri([r,o,a],_,b))}return this}cylX(t,e,i,s,r,o,a){return this.push(s,r,o,0,0,st/2),this.cyl(t,a?.r1??t,e,i,0,-e/2,0,a),this.pop()}cylZ(t,e,i,s,r,o,a){return this.push(s,r,o,st/2,0,0),this.cyl(t,a?.r1??t,e,i,0,-e/2,0,a),this.pop()}ring(t,e,i=24,s=6,r=0,o=0,a=0,l={}){let c=l.arc||Tt,h=l.a0||0,d=l.sz||1,u=(f,p)=>{let m=h+c*f/i,g=Tt*p/s,x=t+e*ot(g);return[[r+ot(m)*x,o+rt(m)*x,a+e*d*rt(g)],[ot(m)*ot(g),rt(m)*ot(g),rt(g)]]};for(let f=0;f<i;f++)for(let p=0;p<s;p++){let m=u(f,p),g=u(f+1,p),x=u(f+1,p+1),v=u(f,p+1);this.tri(m[0],g[0],x[0],m[1],g[1],x[1]),this.tri(m[0],x[0],v[0],m[1],x[1],v[1])}return this}sphere(t,e=0,i=0,s=0,r=10,o=7,a={}){let l=a.sx||1,c=a.sy||1,h=a.sz||1,d=a.t0||0,u=a.t1??st,f=(p,m)=>{let g=Tt*p/r,x=K(d,u,m/o),v=rt(x),y=[v*ot(g),ot(x),v*rt(g)];return[[e+y[0]*t*l,i+y[1]*t*c,s+y[2]*t*h],[y[0]/l,y[1]/c,y[2]/h]]};for(let p=0;p<o;p++)for(let m=0;m<r;m++){let g=f(m,p),x=f(m+1,p),v=f(m+1,p+1),y=f(m,p+1);(p>0||d>0)&&this.tri(g[0],x[0],v[0],g[1],x[1],v[1]),(p<o-1||u<st)&&this.tri(g[0],v[0],y[0],g[1],v[1],y[1])}return this}tube(t,e,i=6,s={}){let r=typeof e=="function"?e:()=>e,o=t.length,a=[],l=new Bt(0,1,0);for(let c=0;c<o;c++){let h=t[Math.max(0,c-1)],d=t[Math.min(o-1,c+1)],u=new Bt(d[0]-h[0],d[1]-h[1],d[2]-h[2]).normalize();Math.abs(l.dot(u))>.95&&(l=Math.abs(u.y)>.9?new Bt(1,0,0):new Bt(0,1,0));let f=new Bt().crossVectors(u,l).normalize();l=new Bt().crossVectors(f,u).normalize();let p=r(c/(o-1)),m=[];for(let g=0;g<=i;g++){let x=Tt*g/i,v=ot(x),y=rt(x),_=f.x*v+l.x*y,b=f.y*v+l.y*y,w=f.z*v+l.z*y;m.push([[t[c][0]+_*p,t[c][1]+b*p,t[c][2]+w*p],[_,b,w]])}a.push(m)}for(let c=0;c<o-1;c++)for(let h=0;h<i;h++){let d=a[c][h],u=a[c][h+1],f=a[c+1][h+1],p=a[c+1][h];s.flat?(this.tri(d[0],f[0],u[0]),this.tri(d[0],p[0],f[0])):(this.tri(d[0],f[0],u[0],d[1],f[1],u[1]),this.tri(d[0],p[0],f[0],d[1],p[1],f[1]))}return this}beam(t,e,i,s=i){let r=new Bt(...t),o=new Bt(...e),a=o.clone().sub(r),l=a.length(),c=new Pt().lookAt(new Bt,a,Math.abs(a.y)/l>.99?new Bt(1,0,0):new Bt(0,1,0));return c.setPosition(r.add(o).multiplyScalar(.5)),this.pushM(c),this.box(i,s,l,0,-s/2,0),this.pop()}extrude(t,e,i,s={}){let r=t.length,o=be.triangulateShape(t.map(a=>new St(a[0],a[1])),[]);for(let a of o){let[l,c,h]=a.map(d=>t[d]);s.noFront||this.tri([l[0],l[1],i],[c[0],c[1],i],[h[0],h[1],i]),s.noBack||this.tri([l[0],l[1],e],[h[0],h[1],e],[c[0],c[1],e])}for(let a=0;a<r;a++){let l=t[a],c=t[(a+1)%r];this.quad([l[0],l[1],e],[c[0],c[1],e],[c[0],c[1],i],[l[0],l[1],i])}return this}blade(t,e,i,s,r="#c98b2e",o={}){let a=o.base??.55,l=o.wide??.32,c=this.col,h=this.em,d=this.ro,u=this.me,f=(p,m,g,x)=>{let v=t*(1+(p-1)*.5),y=e/2*p,_=[[-y*a,0,-.03*t*p],[-y,0,t*l],[0,0,v],[y,0,t*l],[y*a,0,-.03*t*p]].map(w=>[w[0],m,w[2]]),b=[[0,m+g*.75,0],[0,m+g,t*l],[0,m,v]];if(this.tri(_[0],_[1],b[0]),this.tri(_[1],b[1],b[0]),this.tri(_[1],_[2],b[1]),this.tri(_[4],b[0],_[3]),this.tri(_[3],b[0],b[1]),this.tri(_[3],b[1],_[2]),this.tri(_[0],b[0],_[4]),x){let w=[0,m-g*x,t*l];for(let T=0;T<5;T++)this.tri(_[(T+1)%5],_[T],w)}};return r&&(this.set(r,o.eem||0,.35,.8),f(1.13,0,i*.55,.5)),this.set(s,o.em||0,o.ro??.32,o.me??.15),f(1,i*.28,i,0),o.two&&(this.push(0,0,0,0,0,0,1,-1,1),this.set(s,0,o.ro??.32,.15),f(1,i*.28,i,0),this.pop()),o.glow&&(this.set(o.glow,2.4),this.box(e*.07,i*.2,t*.42,0,i*1.12,t*.42,{tz:.9})),this.col=c,this.em=h,this.ro=d,this.me=u,this}count(){return this.p.length/3}build(){let t=new Je;t.setAttribute("position",new ye(this.p,3));let e=this.p.length/3,i=new Int8Array(e*4),s=new Uint8Array(e*4),r=new Uint8Array(e*4),o=a=>a<0?0:a>255?255:Math.round(a);for(let a=0;a<e;a++){for(let l=0;l<3;l++)i[a*4+l]=Math.round(this.n[a*3+l]*127),s[a*4+l]=o(Math.sqrt(this.c[a*3+l])*255);s[a*4+3]=this.l&&this.l[a]||0,r[a*4]=o(this.a[a*4]*255),r[a*4+1]=o(this.a[a*4+1]/8*255),r[a*4+2]=o(this.a[a*4+2]*255),r[a*4+3]=o((this.a[a*4+3]+1)*127.5)}return t.setAttribute("normal",new Lt(i,4,!0)),t.setAttribute("aC",new Lt(s,4,!0)),t.setAttribute("aP",new Lt(r,4,!0)),this.t&&t.setAttribute("aT",new ye(this.t,2)),t.computeBoundingSphere(),this.p=this.n=this.c=this.a=null,t}};var k={body:["#ffffff",0,.22,.25,1],roof:["#ffffff",0,.22,.25,1],glass:["#05070b",0,.04,.15],dark:["#07080b",0,.5,.1],gloss:["#08090c",0,.12,.1],plastic:["#14161a",0,.72,0],mesh:["#050608",0,.75,.2],chrome:["#c3c9d2",0,.13,.95],satin:["#8d949f",0,.32,.9],steel:["#5b616b",0,.4,.8],carbon:["#0d0f13",0,.25,.35],lamp:["#141a22",0,.05,.45],lens:["#8f9aa8",0,.08,.7],led:["#f2f7ff",6,.3,0],bulb:["#fff4dc",5,.3,0],drl:["#eaf3ff",3.2,.3,0],red:["#ff1226",3.6,.3,-1],redg:["#5a0610",.35,.08,.1],redl:["#b80f1c",.9,.1,.1],amber:["#ff8a14",1.1,.2,0],white:["#dfe3e8",0,.25,.1],uya:["#0b0d11",0,.28,.5],koz:["#39424d",0,.03,1],ich:["#0c0d10",0,.8,0],charm:["#1a1b1f",0,.55,0],qaytar:["#aab4c0",0,.12,.95],qora:["#0a0b0d",0,.3,0],neytral:["#43474f",0,.35,.6],gap:["#030304",0,.9,0],soya:["#8a8a8a",0,.3,.2,1],tyre:["#0b0c0e",0,.92,0],rubber:["#0a0b0d",0,.8,0],disc:["#4a4e55",0,.42,.8],caliper:["#c4161c",0,.3,.2],gold:["#caa24a",0,.22,.9],wood:["#3a1d10",0,.3,.1]},Al={glass:["#07090c",.03,.1,.6],shisha:["#c8d4e2",.02,0,.07],qizil:["#9c0714",.05,0,.5],tutun:["#0c0d10",.04,0,.55],sariq:["#d06a08",.05,0,.5]};function lt(n){if(typeof n=="number")return()=>n;let t=n.length,e=[],i=[],s=[];for(let r=0;r<t-1;r+=1)e.push((n[r+1][1]-n[r][1])/(n[r+1][0]-n[r][0]||1e-6));for(let r=0;r<t;r+=1){let o=e[r-1],a=e[r];if(o===void 0||a===void 0)i[r]=s[r]=o??a??0;else if(n[r][2])i[r]=o,s[r]=a;else if(o*a<=0)i[r]=s[r]=0;else{let l=n[r][0]-n[r-1][0],c=n[r+1][0]-n[r][0],h=2*c+l,d=c+2*l;i[r]=s[r]=(h+d)/(h/o+d/a)}}return r=>{if(r<=n[0][0])return n[0][1];if(r>=n[t-1][0])return n[t-1][1];let o=0;for(;r>n[o+1][0];)o+=1;let a=n[o+1][0]-n[o][0],l=(r-n[o][0])/a,c=l*l,h=c*l;return(2*h-3*c+1)*n[o][1]+(h-2*c+l)*a*s[o]+(3*c-2*h)*n[o+1][1]+(h-c)*a*i[o+1]}}var Tl=(n,t,e)=>{let i=Yt(.5+.5*(t-n)/e);return K(t,n,i)-e*i*(1-i)},fe=(n,t,e)=>Array.from({length:e+1},(i,s)=>n+(t-n)*s/e),ht=(n,t)=>{for(let e of[1,-1])n.push(0,0,0,0,0,0,e,1,1),t(e),n.pop()};function zi(n,t,e){let i=[0];for(let a=1;a<n.length;a+=1){let l=n[a-1],c=n[a],h=n[N(n.length-1,a+1)],d=Oi(c[1]-l[1],c[0]-l[0]),u=Oi(h[1]-c[1],h[0]-c[0]),f=bt(u-d);f>st&&(f=Tt-f),i.push(i[a-1]+tt(c[0]-l[0],c[1]-l[1])+(a<n.length-1?f*e:0))}let s=i[i.length-1],r=[],o=0;for(let a=0;a<=t;a+=1){let l=s*a/t;for(;o<i.length-2&&i[o+1]<l;)o+=1;r.push(o+Yt((l-i[o])/(i[o+1]-i[o]||1)))}return r}var tn={side:{q:n=>[n[2],n[1]],d:[1,0,0]},front:{q:n=>[n[0],n[1]],d:[0,0,-1]},rear:{q:n=>[n[0],n[1]],d:[0,0,1]},top:{q:n=>[n[0],n[2]],d:[0,1,0]}},Vi={side:[2,1],front:[0,1],rear:[0,1],top:[0,2]},Gi=n=>{let t=0;for(let e=0;e<n.length;e+=1){let[i,s]=n[e],[r,o]=n[(e+1)%n.length];t+=i*o-r*s}return t/2},On=n=>Gi(n)<0?[...n].reverse():n;function at(n,t=.02,e=4){let i=[];return n.forEach((s,r)=>{let o=n[(r+n.length-1)%n.length],a=n[(r+1)%n.length],l=s[2]??(Array.isArray(t)?t[r]:t);if(!l){i.push([s[0],s[1]]);return}let c=tt(o[0]-s[0],o[1]-s[1]),h=tt(a[0]-s[0],a[1]-s[1]),d=N(l,c*.49,h*.49),u=[s[0]+(o[0]-s[0])/c*d,s[1]+(o[1]-s[1])/c*d],f=[s[0]+(a[0]-s[0])/h*d,s[1]+(a[1]-s[1])/h*d];for(let p=0;p<=e;p+=1){let m=p/e,g=1-m;i.push([g*g*u[0]+2*g*m*s[0]+m*m*f[0],g*g*u[1]+2*g*m*s[1]+m*m*f[1]])}}),i}var Qt=(n,t,e,i=24,s=e,r=0)=>fe(0,i-1,i-1).map(o=>{let a=o/i*Tt,l=ot(a)*e,c=rt(a)*s;return[n+l*ot(r)-c*rt(r),t+l*rt(r)+c*ot(r)]});function Oe(n,t=6,e=!1){let i=n.length,s=o=>e?n[(o+i)%i]:n[Yt(o,0,i-1)],r=[];for(let o=0;o<(e?i:i-1);o+=1)for(let a=0;a<t;a+=1){let[l,c,h,d]=[s(o-1),s(o),s(o+1),s(o+2)],u=a/t;r.push([0,1].map(f=>.5*(2*c[f]+(h[f]-l[f])*u+(2*l[f]-5*c[f]+4*h[f]-d[f])*u*u+(3*c[f]-l[f]-3*h[f]+d[f])*u*u*u)))}return e||r.push(n[i-1].slice(0,2)),r}var Fs=n=>{for(let t=0;t<n.length;t+=1){let e=n[t],i=n[(t+1)%n.length],s=n[(t+2)%n.length];if((i[0]-e[0])*(s[1]-i[1])-(i[1]-e[1])*(s[0]-i[0])<-1e-9)return!1}return!0};function El(n){if(n=On(n).filter((e,i,s)=>{let r=s[(i+1)%s.length];return tt(e[0]-r[0],e[1]-r[1])>1e-5}),Fs(n))return[n];let t=be.triangulateShape(n.map(e=>new St(e[0],e[1])),[]).map(e=>Gi(e.map(i=>n[i]))<0?[e[0],e[2],e[1]]:e);for(let e=!0;e;){e=!1;for(let i=0;i<t.length&&!e;i+=1)for(let s=i+1;s<t.length&&!e;s+=1){let r=t[i],o=t[s];for(let a=0;a<r.length;a+=1){let l=r[a],c=r[(a+1)%r.length],h=o.findIndex((u,f)=>u===c&&o[(f+1)%o.length]===l);if(h<0)continue;let d=[...fe(0,r.length-1,r.length-1).map(u=>r[(a+1+u)%r.length]),...fe(0,o.length-3,V(1,o.length-3)).slice(0,o.length-2).map(u=>o[(h+2+u)%o.length])];new Set(d).size===d.length&&Fs(d.map(u=>n[u]))&&(t[i]=d,t.splice(s,1),e=!0);break}}}return t.map(e=>e.map(i=>n[i]))}function Rl(n){let t=n.length-1,e=[],i=[0];for(let s=0;s<t;s+=1){let r=n[s+1][0]-n[s][0],o=n[s+1][1]-n[s][1],a=tt(r,o)||1e-9;e.push([n[s][0],n[s][1],r/a,o/a,a]),i.push(i[s]+a)}return(s,r)=>{let o=1e9,a=0,l=0;for(let c=0;c<t;c+=1){let[h,d,u,f,p]=e[c],m=s-h,g=r-d,x=Yt(m*u+g*f,c?0:-1e9,c===t-1?1e9:p),v=m-x*u,y=g-x*f,_=v*v+y*y;_<o-1e-12&&(o=_,a=(u*g-f*m>=0?1:-1)*Fe(_),l=(i[c]+x)/i[t])}return[a,Yt(l)]}}function Cl(n,t){let e=n.length,i=[];for(let s=0;s<e;s+=1){let r=n[s],o=n[(s+1)%e],a=o[0]-r[0],l=o[1]-r[1],c=a*a+l*l;c>1e-14&&i.push([r[0],r[1],a,l,c,t&&r[0]<1e-4&&o[0]<1e-4])}return(s,r)=>{let o=1e9,a=!1;for(let[l,c,h,d,u,f]of i){if(c>r!=c+d>r&&s<h*(r-c)/d+l&&(a=!a),f)continue;let p=Yt(((s-l)*h+(r-c)*d)/u),m=s-l-p*h,g=r-c-p*d;o=N(o,m*m+g*g)}return(a?1:-1)*Fe(o)}}function Hi(n,t,e=!0){n=On(n);let i=n.length;return n.map((s,r)=>{let o=n[(r+i-1)%i],a=n[(r+1)%i],l=(f,p)=>{let m=p[0]-f[0],g=p[1]-f[1],x=tt(m,g)||1;return e&&f[0]<1e-4&&p[0]<1e-4?[0,0,1]:[-g/x,m/x,0]},c=l(o,s),h=l(s,a);if(c[2]||h[2]){let f=c[2]?h:c;return[s[0],s[1]+(bt(f[1])>.2?t/f[1]:0)]}let d=1+c[0]*h[0]+c[1]*h[1],u=N(3,1/V(d,.15));return[V(e&&s[0]>=0?0:-1e9,s[0]+(c[0]+h[0])*t*u),s[1]+(c[1]+h[1])*t*u]})}var Zt=(n,t,e=3)=>V(e,Math.round(n*t));function ki(n,t){if(t>=1)return n;let{cyl:e,sphere:i,ring:s,tube:r}=n,o=Fe(t);return n.cyl=(a,l,c,h,...d)=>e.call(n,a,l,c,Zt(h||10,o,N(h||10,6)),...d),n.sphere=(a,l,c,h,d=10,u=7,f)=>i.call(n,a,l,c,h,Zt(d,o,5),Zt(u,o,4),f),n.ring=(a,l,c=24,h=6,...d)=>s.call(n,a,l,Zt(c,o,8),3,...d),n.tube=(a,l,c=6,h)=>r.call(n,a,l,3,h),n}var Il={A:[[[0,0],[2.2,6],[4.4,0]],[[.8,2.1],[3.6,2.1]]],B:[[[0,0],[0,6],[3,6],[3.8,5.2],[3.8,3.8],[3,3.1],[0,3.1]],[[3,3.1],[4,2.3],[4,.8],[3.2,0],[0,0]]],C:[[[4,5],[3,6],[1,6],[0,5],[0,1],[1,0],[3,0],[4,1]]],D:[[[0,0],[0,6],[2.8,6],[4,4.8],[4,1.2],[2.8,0],[0,0]]],E:[[[3.8,6],[0,6],[0,0],[3.8,0]],[[0,3],[3.2,3]]],F:[[[3.8,6],[0,6],[0,0]],[[0,3],[3.2,3]]],G:[[[4,5],[3,6],[1,6],[0,5],[0,1],[1,0],[3,0],[4,1],[4,2.7],[2.4,2.7]]],H:[[[0,0],[0,6]],[[4,0],[4,6]],[[0,3],[4,3]]],I:[[[.4,0],[.4,6]]],K:[[[0,0],[0,6]],[[4,6],[0,2.6]],[[1.4,3.8],[4.2,0]]],L:[[[0,6],[0,0],[3.6,0]]],M:[[[0,0],[0,6],[2.4,1.6],[4.8,6],[4.8,0]]],N:[[[0,0],[0,6],[4,0],[4,6]]],O:[[[1,0],[0,1],[0,5],[1,6],[3.2,6],[4.2,5],[4.2,1],[3.2,0],[1,0]]],P:[[[0,0],[0,6],[3,6],[4,5.1],[4,3.6],[3,2.7],[0,2.7]]],R:[[[0,0],[0,6],[3,6],[4,5.1],[4,3.6],[3,2.7],[0,2.7]],[[2.2,2.7],[4.1,0]]],S:[[[4,5.1],[3,6],[1,6],[0,5.1],[0,3.8],[1,3.1],[3,2.9],[4,2.2],[4,.9],[3,0],[1,0],[0,.9]]],T:[[[0,6],[4.2,6]],[[2.1,6],[2.1,0]]],U:[[[0,6],[0,1],[1,0],[3,0],[4,1],[4,6]]],V:[[[0,6],[2.2,0],[4.4,6]]],Y:[[[0,6],[2.1,3],[4.2,6]],[[2.1,3],[2.1,0]]],Z:[[[0,6],[4,6],[0,0],[4,0]]],X:[[[0,0],[4,6]],[[0,6],[4,0]]],\u0417:[[[0,5.2],[1,6],[3,6],[4,5.1],[4,3.9],[3,3.1],[1.6,3.1]],[[3,3.1],[4,2.2],[4,.9],[3,0],[1,0],[0,.8]]],5:[[[3.8,6],[.4,6],[.1,3.4],[2.8,3.6],[3.9,2.7],[3.9,1],[2.8,0],[0,.3]]],1:[[[.2,4.8],[1.6,6],[1.6,0]]],6:[[[3.6,6],[1,5],[0,2.8],[0,1],[1,0],[3,0],[4,1],[4,2.4],[3,3.4],[.3,3]]],3:[[[0,6],[3.8,6],[1.8,3.6],[3,3.6],[4,2.6],[4,1],[3,0],[0,.3]]]},Pl=n=>n==="body"||n==="roof"?"soya":Array.isArray(n)&&typeof n[0]=="string"?["#"+[1,3,5].map(t=>Math.round(parseInt(n[0].slice(t,t+2),16)*.54).toString(16).padStart(2,"0")).join(""),...n.slice(1)]:"gap",Ll=new Set(["red","redl","drl","led","amber"]),Bn=class{constructor(t,e=1,i=e>=.3){this.D=t,this.q=e,this.tiniq=i,this.qosh=new Map,this.t=[],this.g=ki(new Me,e),this.g.push(0,0,-t.L/2),this.lines=[],this.words=[],this.solo=[],this.oraliq=[],this.grids={}}shell(){let{D:t,q:e}=this,i=t.Lb||t.L,s=lt(t.bot),r=lt(t.sh),o=lt(t.top),a=lt(t.w),l=lt(t.nose),c=lt(t.tail),h=lt(t.lk??2.2),d=t.vk||[0,.1,.32,.58,.8,.92,1],u=t.sec.map(([A,M])=>[A,lt(d.map((P,D)=>[P,M[D],(t.hard||[]).includes(D)?1:0]))]),f=(A,M)=>{let P=0;for(;P<u.length-1&&A>u[P+1][0];)P+=1;if(A<=u[0][0]||P===u.length-1)return u[A<=u[0][0]?0:P][1](M);let D=(A-u[P][0])/(u[P+1][0]-u[P][0]),H=D*D*(3-2*D);return K(u[P][1](M),u[P+1][1](M),H)},[p,m,g]=t.front,[x,v,y]=t.back,_=(A,M,P)=>{let D=P?x:p,H=lt(P?v:m)(M),q=P?y:g,U=(P?c:l)(M),Z=wt=>P?i-wt:wt,Y=wt=>a(Z(wt))-f(Z(wt),M),W=rt(A),J=ot(A),C=1e6;if(W>.001){C=Y(D)/W;for(let wt=0;wt<6;wt+=1)C=K(C,Y(V(U,D-C*J))/W,.7)}let F=H*(W/Y(D))**2,j=J,X=U-D,et=F>1e-7?(-j+Fe(j*j-4*F*X))/(2*F):J>1e-4?-X/j:1e6,pt=Nt(Nt(C,-q)+Nt(et,-q),-1/q),ft=Yt((A-1.1)/(st/2-1.1)),xt=K(pt,C,ft*ft*(3-2*ft));return[xt*W,Z(D-xt*J)]},b=fe(0,st/2,200),w=Zt(t.nf||18,e,5),T=A=>{let M=b.map(P=>_(P,.5,A));return zi(M,w,.3).map(P=>{let D=Math.floor(P);return K(b[D],b[N(200,D+1)],P-D)})},R=[];for(let A=0;A<d.length-1;A+=1){let M=V(e<.5?1:2,Math.ceil((d[A+1]-d[A])/(.055/e)));for(let P=0;P<M;P+=1)R.push(K(d[A],d[A+1],P/M))}R.push(1);let S=new Set((t.hard||[]).map(A=>R.findIndex(M=>bt(M-d[A])<1e-9))),L=[];for(let A of T(!1))L.push(M=>_(A,M,!1));let E=Zt(t.ns||46,e,9);for(let A=1;A<E;A+=1){let M=K(p,i-x,A/E);L.push(P=>[a(M)-f(M,P),M])}for(let A of T(!0).reverse())L.push(M=>_(A,M,!0));let I=Zt(t.nu||10,e,3),z=L.map(A=>{let M=R.map(Z=>{let[Y,W]=A(Z);return[Y,K(s(W),r(W),Z),W]}),[P,D,H]=M[M.length-1],q=o(H),U=h(H);for(let Z=1;Z<=I;Z+=1){let Y=Z===I?0:ot(Z/I*st/2),W=P*Y;M.push([W,q+(D-q)*Nt(Y,U)+(t.lid?t.lid(W,H,P):0),H])}return M});this.net(z,"k",S,S.has(R.length-1)?0:R.length-1),this.at={bot:s,sh:r,top:o,w:a,ins:f},this.butun=this.t.slice()}cabin(t=this.D.cab,e="c"){let{D:i,q:s}=this,r=lt(t.top),o=lt(t.w),a=t.belt?lt(t.belt):this.at.sh,l=lt(t.tum),c=t.peak,h=lt(t.crown??.05),d=t.curv??.1,u=lt(t.r??.08),f=t.bf??.25,p=t.br??.2,m=t.sq??2,g=E=>r(N(E,c)),x=E=>r(V(E,c)),v=(E,I)=>{let z=o(I),A=Nt(E/z,m),M=N(g(I-f*A),x(I+p*A))-h(I)*A,P=l(I),D=V(0,z-E),H=d>1e-4?(-P+Fe(P*P+4*d*D))/(2*d):D/P;return Tl(M,a(I)+H,u(I))},y=t.top[0][0],_=t.top[t.top.length-1][0],b=fe(0,400,400).map(E=>{let I=K(y,_,E/400);return[I,r(I)]}),T=zi(b,Zt(t.ns||54,s,12),.35).map(E=>{let I=Math.floor(E);return K(b[I][0],b[N(400,I+1)][0],E-I)}).map(E=>{let I=o(E),z=fe(0,1,160).map(M=>{let P=I*(1-M*M*(3-2*M)*.5-M*.5);return[P,v(P,E)]}),A=[[I+(t.lap??.02),a(E)-.07,E]];for(let M of zi(z,Zt(t.nt||26,s,6),.12)){let P=Math.floor(M),D=N(160,P+1);A.push([K(z[P][0],z[D][0],M-P),K(z[P][1],z[D][1],M-P),E])}return A[A.length-1][0]=0,A}),R=this.t.length;this.net(T,e,new Set),this.roofY=(E,I)=>v(E,I);let S=i.Lb||i.L,L=E=>E.p.every(I=>I[1]<a(I[2])+.004&&(I[2]>S-i.back[0]*.8||I[2]<i.front[0]*.5));this.t=this.t.filter((E,I)=>I<R||!L(E))}net(t,e,i,s=0){let r=t.length,o=t[0].length,a=[],l=(u,f,p)=>{let m=[f[0]-u[0],f[1]-u[1],f[2]-u[2]],g=[p[0]-u[0],p[1]-u[1],p[2]-u[2]];return[m[1]*g[2]-m[2]*g[1],m[2]*g[0]-m[0]*g[2],m[0]*g[1]-m[1]*g[0]]};for(let u=0;u<r-1;u+=1){a.push([]);for(let f=0;f<o-1;f+=1){let p=t[u][f],m=t[u+1][f],g=t[u+1][f+1],x=t[u][f+1],v=l(p,g,m),y=l(p,x,g);a[u].push([v[0]+y[0],v[1]+y[1],v[2]+y[2]])}}let c=(u,f,p)=>{let m=[0,0,0];for(let x of[u-1,u])for(let v of[f-1,f]){if(x<0||v<0||x>=r-1||v>=o-1||p&&p>0!=(v===f))continue;let y=a[x][v];m[0]+=y[0],m[1]+=y[1],m[2]+=y[2]}t[u][f][0]<1e-6&&(m[0]=0);let g=tt(...m);return g>1e-12?m.map(x=>x/g):[0,1,0]},h=t.map((u,f)=>u.map((p,m)=>i.has(m)?[c(f,m,-1),c(f,m,1)]:[c(f,m,0)]));if(s){let f=new Map,p=(v,y,_)=>(Math.floor(v/.25)+9)*1e6+(Math.floor(y/.25)+9)*1e3+Math.floor(_/.25)+9,m=t.map(v=>v[s]),g=[];for(let v=0;v<r;v+=1)for(let y=1;y<o;y+=1){let _=t[v][y],b=9;for(let R of m)b=N(b,tt(_[0]-R[0],_[1]-R[1],_[2]-R[2]));if(b>.34+.25)continue;let w=0;for(let R of[v-1,v])for(let S of[y-1,y])R>=0&&S>=0&&R<r-1&&S<o-1&&(w+=tt(...a[R][S]));let T=h[v][y][0];b<.34&&!i.has(y)&&g.push([v,y,b,_,T]);for(let R of _[0]<.25?[1,-1]:[1]){let S=_[0]*R,L=p(S,_[1],_[2]),E=f.get(L);E||f.set(L,E=[]),E.push([S,_[1],_[2],T[0]*R,T[1],T[2],w])}}let x=g.map(([,,v,y,_])=>{let b=0,w=0,T=0;for(let I=-1;I<2;I+=1)for(let z=-1;z<2;z+=1)for(let A=-1;A<2;A+=1)for(let M of f.get(p(y[0]+I*.25,y[1]+z*.25,y[2]+A*.25))||[]){let P=(M[0]-y[0])**2+(M[1]-y[1])**2+(M[2]-y[2])**2;if(P>.25*.25)continue;let D=Math.exp(-P/.018)*M[6];b+=M[3]*D,w+=M[4]*D,T+=M[5]*D}let R=tt(b,w,T);if(R<1e-9)return _;let S=Yt((.34-v)/.2),L=[_[0]+(b/R-_[0])*S,_[1]+(w/R-_[1])*S,_[2]+(T/R-_[2])*S];y[0]<1e-6&&(L[0]=0);let E=tt(...L)||1;return L.map(I=>I/E)});g.forEach(([v,y],_)=>{h[v][y]=[x[_]]})}let d=(u,f,p,m,g,x)=>{let v=l(u,f,p);tt(...v)<1e-9||this.t.push({p:[u,f,p],n:[m,g,x],m:"body",k:e})};for(let u=0;u<r-1;u+=1)for(let f=0;f<o-1;f+=1){let p=t[u][f],m=t[u+1][f],g=t[u+1][f+1],x=t[u][f+1],v=_=>h[_][f][h[_][f].length-1],y=_=>h[_][f+1][0];d(p,g,m,v(u),y(u+1),v(u+1)),d(p,x,g,v(u),y(u),y(u+1))}}relyef(t,e){let{q:i,d:s}=tn[t],r=t==="side"?2:0,o=t==="top"?2:1,a=this.D.L,l=e.s||(t==="front"?[-1,a*.45]:t==="rear"?[a*.55,a+1]:[-1,a+1]),[c,h,d,u]=e.box,{h:f,on:p="k",kes:m,yaqin:g}=e,x=(e.max||.07)/Yt(this.q*1.1,.35,1),v=4e-4,y=(S,L)=>({p:S,n:L,q:i(S),F:[]}),_=(S,L)=>S.F[L]??=m[L][0]===m[0][0]?S.f??=m[0][0](S.q[0],S.q[1]):m[L][0](S.q[0],S.q[1]),b=S=>{if(S.p[2]<l[0]||S.p[2]>l[1])return 0;let L=Yt((S.n[0]*s[0]+S.n[1]*s[1]+S.n[2]*s[2]-.05)/.28);return L*L*(3-2*L)},w=(S,L,E)=>{let I=S.n.map((A,M)=>A+(L.n[M]-A)*E),z=tt(...I)||1;return y(S.p.map((A,M)=>A+(L.p[M]-A)*E),I.map(A=>A/z))},T=(S,L,E)=>{let I=-1,z=x;if(E<7)for(let H=0;H<3;H+=1){let q=L[H].q,U=L[(H+1)%3].q,Z=tt(q[0]-U[0],q[1]-U[1]);Z>z&&g((q[0]+U[0])/2,(q[1]+U[1])/2)<Z*.55&&(z=Z,I=H)}if(I<0){S.push(L);return}let A=L[I],M=L[(I+1)%3],P=L[(I+2)%3],D=w(A,M,.5);T(S,[A,D,P],E+1),T(S,[D,M,P],E+1)},R=[];for(let S of this.t){if(S.k!==p){R.push(S);continue}let L=S.p[0],E=S.p[1],I=S.p[2];if(V(L[r],E[r],I[r])<c||N(L[r],E[r],I[r])>d||V(L[o],E[o],I[o])<h||N(L[o],E[o],I[o])>u){R.push(S);continue}let z=S.p.map((M,P)=>y(M,S.n[P]));if(!z.some(b)){R.push(S);continue}let A=[];T(A,z,0),m.forEach(([,M],P)=>{for(let D of M){let H=[];for(let q of A){let U=q.map(W=>{let J=_(W,P)-D;return bt(J)<.0012?0:J});if(!(V(...U)>0&&N(...U)<0)){H.push(q);continue}let Z=[],Y=[];for(let W=0;W<3;W+=1){let J=q[W],C=q[(W+1)%3],F=U[W],j=U[(W+1)%3];if(F>=0&&Z.push(J),F<=0&&Y.push(J),F*j<0){let X=w(J,C,F/(F-j));X.F[P]=D,Z.push(X),Y.push(X)}}for(let W of[Z,Y])for(let J=1;J<W.length-1;J+=1)H.push([W[0],W[J],W[J+1]])}A=H}});for(let M of A){let P=(M[0].q[0]+M[1].q[0]+M[2].q[0])/3,D=(M[0].q[1]+M[1].q[1]+M[2].q[1])/3,H=[],q=[];for(let U of M){let Z=b(U),Y=f(U.q[0],U.q[1]),W=U.q[0],J=U.q[1];m.forEach(([pt,ft,xt],wt)=>{if(!xt)for(let $t of ft){if(bt(_(U,wt)-$t)>.0022)continue;let pe=pt(P,D)-$t;for(let nn of[.06,.16,.35,.65,1]){W=U.q[0]+(P-U.q[0])*nn,J=U.q[1]+(D-U.q[1])*nn;let Zi=pt(W,J)-$t;if(Zi*pe>0&&bt(Zi)>v*1.5)break}}});let C=(f(W+v,J)-f(W-v,J))/(2*v),F=(f(W,J+v)-f(W,J-v))/(2*v),j=V(0,U.n[0]*s[0]+U.n[1]*s[1]+U.n[2]*s[2])*Z,X=[...U.n];X[r]-=C*j,X[o]-=F*j,!e.orta&&U.p[0]<1e-6&&(X[0]=0);let et=tt(...X)||1;H.push([U.p[0]+s[0]*Y*Z,U.p[1]+s[1]*Y*Z,U.p[2]+s[2]*Y*Z]),q.push(X.map(pt=>pt/et))}R.push({p:H,n:q,m:S.m,k:S.k})}}return this.t=R,this.grids={},p==="k"&&(this.butun=R.filter(S=>S.k==="k")),this}qirra(t,e,i,s,r,o={}){if(this.q<.3&&!o.katta)return this;let a=o.silliq===0?e:Oe(e,o.silliq||6),l=Rl(a),c=lt(typeof i=="number"?o.uch===0?[[0,i],[1,i]]:[[0,0],[o.uch??.14,i],[1-(o.uch2??o.uch??.14),i],[1,0]]:i),h=o.pw??2,d=a.map(g=>g[0]),u=a.map(g=>g[1]),f=V(s,r),p=g=>g<.014?[g]:this.q<.5?[g*.5,g]:[g*.22,g*.52,g],m=(g,x)=>l(g,x)[0];return this.relyef(t,{...o,box:[N(...d)-f,N(...u)-f,V(...d)+f,V(...u)+f],kes:[[m,[0]],[m,[...p(s),...p(r).map(g=>-g)],!0]],max:o.max||V(.05,N(.1,f)),yaqin:(g,x)=>{let[v]=l(g,x);return V(0,v-s,-r-v)},h:(g,x)=>{let[v,y]=l(g,x),_=v>0?s:r,b=1-bt(v)/_;return b>0?c(y)*Nt(b,h):0}})}shakl(t,e,i,s=.03,r={}){if(this.q<.3&&!r.katta)return this;let o=On(at(e,e.map(u=>t!=="side"&&u[0]<1e-6?0:r.r??.02))),a=Cl(o,t!=="side"),l=o.map(u=>u[0]),c=o.map(u=>u[1]),h=typeof i=="function"?i:()=>i,d=r.keskin?u=>u:u=>u*u*(3-2*u);return this.relyef(t,{...r,box:[N(...l),N(...c),V(...l),V(...c)],kes:[[a,r.keskin?[0,s]:[0],!r.keskin],[a,r.keskin?[]:this.q<.5?[s]:[s*.25,s*.6,s],!0]],max:r.max||.06,yaqin:(u,f)=>{let p=a(u,f);return V(0,-p,p-s)},h:(u,f)=>{let p=a(u,f);return p>0?h(u,f)*d(N(1,p/s)):0}})}bort(t,e,i,s,r,o={}){this.qosh.set(t,(this.qosh.get(t)||0)+s*.92);let a=o.flat??0,l=o.tekis||0,c=lt([[e-.3,o.past??.25],[e+.1,1]]),h=(f,p)=>a?Nt(Nt(bt(f-t),2+a)+Nt(bt(p-e),2+a),1/(2+a)):tt(f-t,p-e),d=o.keskin?f=>(1-f)**2:f=>(1-f)**2*(1+2*f),u=i+r+.02;return this.relyef("side",{...o,box:[t-u,e-.5,t+u,e+u],kes:[[h,l||o.keskin?[i+l]:[i],!(l||o.keskin)],[h,[i+l+(r-l)*.3,i+l+(r-l)*.62,i+r],!0]],max:o.max||.08,yaqin:(f,p)=>{let m=h(f,p);return V(0,m-i-r,i-.05-m)},h:(f,p)=>{let m=h(f,p)-i,g=m<=l?0:(m-l)/(r-l);return g>=1?0:s*d(g)*c(p)}})}grid(t,e,i){let s=i?`${t}0`:t;if(!e&&this.grids[s])return this.grids[s];let{d:r}=tn[t],[o,a]=Vi[t],l=new Map,c=.09,h=i?this.butun:this.t;for(let d=0;d<h.length;d+=1){let u=h[d];if(u.k==="g"||u.n[0][0]*r[0]+u.n[0][1]*r[1]+u.n[0][2]*r[2]+u.n[1][0]*r[0]+u.n[1][1]*r[1]+u.n[1][2]*r[2]<.02)continue;let[p,m,g]=u.p,x=V(p[o],m[o],g[o])/c,v=Math.floor(N(p[a],m[a],g[a])/c),y=V(p[a],m[a],g[a])/c;for(let _=Math.floor(N(p[o],m[o],g[o])/c);_<=x;_+=1)for(let b=v;b<=y;b+=1){let w=_*4096+b,T=l.get(w);T||l.set(w,T=[]),T.push(d)}}return this.grids[s]={cells:l,all:h,S:c}}hit(t,e,i,s,r){let{cells:o,all:a,S:l}=this.grid(t,!1,r),{d:c}=tn[t],[h,d]=Vi[t],u=null,f=-1e9;for(let p of o.get(Math.floor(e/l)*4096+Math.floor(i/l))||[]){let m=a[p];if(s&&m.k!==s)continue;let[g,x,v]=m.p,y=(x[d]-v[d])*(g[h]-v[h])+(v[h]-x[h])*(g[d]-v[d]);if(bt(y)<1e-12)continue;let _=((x[d]-v[d])*(e-v[h])+(v[h]-x[h])*(i-v[d]))/y,b=((v[d]-g[d])*(e-v[h])+(g[h]-v[h])*(i-v[d]))/y,w=1-_-b;if(_<-.002||b<-.002||w<-.002)continue;let T=[0,1,2].map(S=>m.p[0][S]*_+m.p[1][S]*b+m.p[2][S]*w);if(t==="front"&&T[2]>this.D.L*.45||t==="rear"&&T[2]<this.D.L*.55)continue;let R=T[0]*c[0]+T[1]*c[1]+T[2]*c[2];if(R>f){f=R;let S=[0,1,2].map(E=>m.n[0][E]*_+m.n[1][E]*b+m.n[2][E]*w),L=tt(...S)||1;u={p:T,n:S.map(E=>E/L),m:m.m}}}return u}paint(t,e,i,s={}){let r=s.r===void 0&&!e.some(_=>_[2])?e:at(e,e.map(_=>t!=="side"&&_[0]<1e-6?0:s.r??0));r=On(r);let{q:o,d:a}=tn[t],l=this.D.L,c=s.s||(t==="front"?[0,l*.45]:t==="rear"?[l*.55,l]:[-1,l+1]),h=El(r),d=s.min??.08,u=r.map(_=>_[0]),f=r.map(_=>_[1]),p=[N(...u),N(...f),V(...u),V(...f)],m=[],g=[],x=null;s.in&&(x=this.border(t,r,s));let[v,y]=Vi[t];for(let _ of this.t){let b=_.p[0],w=_.p[1],T=_.p[2];if(V(b[v],w[v],T[v])<=p[0]||N(b[v],w[v],T[v])>=p[2]||V(b[y],w[y],T[y])<=p[1]||N(b[y],w[y],T[y])>=p[3]){m.push(_);continue}let R=(_.n[0][0]+_.n[1][0]+_.n[2][0])*a[0]+(_.n[0][1]+_.n[1][1]+_.n[2][1])*a[1]+(_.n[0][2]+_.n[1][2]+_.n[2][2])*a[2];if(_.k==="g"||R/3<d||s.xm&&V(_.p[0][0],_.p[1][0],_.p[2][0])<s.xm||s.on&&_.k!==s.on||s.of&&!s.of.includes(_.m)||V(_.p[0][2],_.p[1][2],_.p[2][2])<=c[0]||N(_.p[0][2],_.p[1][2],_.p[2][2])>=c[1]){m.push(_);continue}let S=_.p.map(o),L=[_.p.map((I,z)=>({p:I,n:_.n[z],q:S[z]}))],E=!1;for(let I of h){let z=[];for(let A of L){let M=A,P=[];for(let D=0;D<I.length+2&&M.length;D+=1){let H=I[D%I.length],q=I[(D+1)%I.length],U=q[0]-H[0],Z=q[1]-H[1],Y=[],W=[],J=D===I.length?C=>C.p[2]-c[0]:D>I.length?C=>c[1]-C.p[2]:C=>U*(C.q[1]-H[1])-Z*(C.q[0]-H[0]);for(let C=0;C<M.length;C+=1){let F=M[C],j=M[(C+1)%M.length],X=J(F),et=J(j);if(X>=0&&Y.push(F),X<=0&&W.push(F),X>0&&et<0||X<0&&et>0){let pt=X/(X-et),ft=(wt,$t)=>wt.map((pe,nn)=>pe+($t[nn]-pe)*pt),xt={p:ft(F.p,j.p),n:ft(F.n,j.n),q:ft(F.q,j.q)};Y.push(xt),W.push(xt)}}W.length>2&&P.push(W),M=Y.length>2?Y:[]}M.length&&bt(Gi(M.map(D=>D.q)))>1e-9?(E=!0,g.push([M,_]),z.push(...P)):z.push(A)}L=z}if(!E){m.push(_);continue}for(let I of L)this.fan(m,I,_.m,_.k)}if(i!==null)for(let[_,b]of g)this.fan(m,s.in?_.map(w=>({p:w.p.map((T,R)=>T-a[R]*s.in),n:w.n})):_,i,s.k||b.k);if(this.t=m,s.oyna&&this.tiniq)for(let[_]of g)this.fan(m,_.map(b=>({p:b.p.map((w,T)=>w+b.n[T]*.0012),n:b.n})),s.oyna,"g");return x&&this.t.push(...x),this}where(t,e,i={}){let s=[];for(let r of this.t){if((i.of||["body"]).indexOf(r.m)<0||i.on&&r.k!==i.on){s.push(r);continue}let o=r.p.map((c,h)=>({p:c,n:r.n[h],d:t(c,r.n[h])})),a=[],l=[];o.forEach((c,h)=>{let d=o[(h+1)%3];if((c.d>=0?a:l).push(c),c.d>0&&d.d<0||c.d<0&&d.d>0){let u=c.d/(c.d-d.d),f=(m,g)=>m.map((x,v)=>x+(g[v]-x)*u),p={p:f(c.p,d.p),n:f(c.n,d.n)};a.push(p),l.push(p)}}),a.length>2&&e!==null&&this.fan(s,a,e,r.k),l.length>2&&this.fan(s,l,r.m,r.k)}return this.t=s,this}above(t,e,i){let s=lt(t);return this.where(r=>r[1]-s(r[2]),e,i)}panel(t,e="body",i="k"){let s=[0,1,2].map(c=>t[1][c]-t[0][c]),r=[0,1,2].map(c=>t[2][c]-t[0][c]),o=[s[1]*r[2]-s[2]*r[1],s[2]*r[0]-s[0]*r[2],s[0]*r[1]-s[1]*r[0]],a=tt(...o),l=t.reduce((c,h)=>[c[0]+h[0]/t.length,c[1]+h[1]/t.length,c[2]+h[2]/t.length],[0,0,0]);o=o.map(c=>c/a),o[0]*l[0]+o[1]*(l[1]-this.D.H*.45)+o[2]*(l[2]-this.D.L/2)*.3<0&&(o=o.map(c=>-c));for(let c=1;c<t.length-1;c+=1)this.t.push({p:[t[0],t[c],t[c+1]],n:[o,o,o],m:e,k:i});return this}fan(t,e,i,s){for(let r=1;r<e.length-1;r+=1){let o=e[0],a=e[r],l=e[r+1],c=[0,1,2].map(d=>a.p[d]-o.p[d]),h=[0,1,2].map(d=>l.p[d]-o.p[d]);tt(c[1]*h[2]-c[2]*h[1],c[2]*h[0]-c[0]*h[2],c[0]*h[1]-c[1]*h[0])>2e-8&&t.push({p:[o.p,a.p,l.p],n:[o.n,a.n,l.n],m:i,k:s})}}border(t,e,i){let{d:s}=tn[t],r=[],o=[];e.forEach((l,c)=>{let h=e[(c+1)%e.length],d=V(1,Math.ceil(tt(h[0]-l[0],h[1]-l[1])/(.05/this.q)));for(let u=0;u<d;u+=1)r.push([K(l[0],h[0],u/d),K(l[1],h[1],u/d)])});let a=r.map(l=>this.hit(t,V(l[0],t==="side"?-9:0),l[1],i.on));for(let l=0;l<r.length;l+=1){let c=a[l],h=a[(l+1)%r.length];if(!c||!h||t!=="side"&&r[l][0]<1e-4&&r[(l+1)%r.length][0]<1e-4)continue;let d=_=>_.map((b,w)=>b-s[w]*i.in),u=c.p,f=h.p,p=d(f),m=d(u),g=[0,1,2].map(_=>f[_]-u[_]),x=[g[1]*s[2]-g[2]*s[1],g[2]*s[0]-g[0]*s[2],g[0]*s[1]-g[1]*s[0]],v=tt(...x)||1,y=x.map(_=>-_/v);o.push({p:[u,f,p],n:[y,y,y],m:i.wall||"dark",k:"w"},{p:[u,p,m],n:[y,y,y],m:i.wall||"dark",k:"w"})}return o}line(t,e,i,s,r={}){return this.lines.push([t,r.smooth?Oe(e,r.smooth,r.closed):e,i,s,r]),this}drawLine(t,e,i,s,r){if(this.q<.3&&!Ll.has(s)&&(s==="gap"||i<=.036))return;if(s==="gap"&&i<=.02){this.seam(t,e,i,r);return}let o=(r.up||0)>=.03&&(t==="front"||t==="rear")&&!!this.butun&&e[0][0]<.01&&e[0][1]<.3,{wz:a,wheel:l}=this.D,c=o?a[0]-l[0].R-.07:0,h=o?a[a.length-1]+l[l.length-1].R+.07:0,d=(_,b)=>{let w=this.hit(t,_,b,o||r.butun?"k":r.on,o||r.butun);return w&&o&&(t==="front"?w.p[2]>c:w.p[2]<h)?null:w};if(o){let _=this.at.bot(t==="front"?0:this.D.L)+i/2+.004;e=e.map(([b,w])=>[b,V(w,_)])}let u=[],f=(r.step||(o?.014:.035))/this.q;r.closed&&(e=[...e,e[0]]);for(let _=0;_<e.length-1;_+=1){let b=e[_],w=e[_+1],T=V(1,Math.ceil(tt(w[0]-b[0],w[1]-b[1])/f));for(let R=0;R<T;R+=1)u.push([K(b[0],w[0],R/T),K(b[1],w[1],R/T)])}u.push(e[e.length-1]);let p=typeof i=="function"?i:()=>i,m=r.up||0,g=r.off??.0025,x=u.map((_,b)=>{let w=u[V(0,b-1)],T=u[N(u.length-1,b+1)],R=tt(T[0]-w[0],T[1]-w[1])||1,S=-(T[1]-w[1])/R,L=(T[0]-w[0])/R,E=p(b/(u.length-1))/2,I=d(_[0],_[1]),z=[1,-1].map(A=>d(t==="side"?_[0]+S*E*A:V(0,_[0]+S*E*A),_[1]+L*E*A)||I);return I||z[0]&&z[1]?z:null}),v=(_,b)=>_.p.map((w,T)=>w+_.n[T]*b),y=(_,b,w,T)=>this.t.push({p:[_,b,w],n:T,m:s,k:"l"});for(let _=0;_<x.length-1;_+=1){if(!x[_]||!x[_+1]||!x[_][0]||!x[_][1]||!x[_+1][0]||!x[_+1][1])continue;let[b,w]=x[_],[T,R]=x[_+1];if(tt(b.p[0]-T.p[0],b.p[1]-T.p[1],b.p[2]-T.p[2])>(r.jump||.16))continue;let S=P=>g+(o?V(N(m,.022),m*N(1,bt(P.n[2])*1.25)):m),L=S(b),E=S(T),I=v(b,L),z=v(w,L),A=v(R,E),M=v(T,E);if(y(I,z,A,[b.n,w.n,R.n]),y(I,A,M,[b.n,R.n,T.n]),m)for(let[P,D,H]of[[b,T,1],[w,R,-1]]){let q=v(P,L),U=v(D,E),Z=v(P,-.004),Y=v(D,-.004),W=[0,1,2].map(F=>(b.p[F]-w.p[F])*H),J=tt(...W)||1,C=W.map(F=>F/J);y(q,U,Y,[C,C,C]),y(q,Y,Z,[C,C,C])}}}seam(t,e,i,s){let r=[],o=(s.step||.035)/this.q,a=i*1.55/V(.5,N(1,this.q)),l=i*.16,c=t==="side";s.closed&&(e=[...e,e[0]]);for(let d=0;d<e.length-1;d+=1){let u=e[d],f=e[d+1],p=V(1,Math.ceil(tt(f[0]-u[0],f[1]-u[1])/o));for(let m=0;m<p;m+=1)r.push([K(u[0],f[0],m/p),K(u[1],f[1],m/p)])}r.push(e[e.length-1]);let h=r.map((d,u)=>{let f=r[V(0,u-1)],p=r[N(r.length-1,u+1)],m=tt(p[0]-f[0],p[1]-f[1])||1,g=-(p[1]-f[1])/m,x=(p[0]-f[0])/m,v=this.hit(t,d[0],d[1],s.on);if(!v)return null;let y=(u===0||u===r.length-1)&&!s.closed&&(c||d[0]>.01);return[a,l,-l,-a].map((_,b)=>{let w=this.hit(t,c?d[0]+g*_:V(0,d[0]+g*_),d[1]+x*_,s.on),T=w&&tt(w.p[0]-v.p[0],w.p[1]-v.p[1],w.p[2]-v.p[2])<a*4?w:v;return{p:T.p.map((R,S)=>R+T.n[S]*.0025),n:T.n,m:y||b===0||b===3?T.m:Pl(v.m)}})});for(let d=0;d<h.length-1;d+=1){let u=h[d],f=h[d+1];if(!(!u||!f||tt(u[1].p[0]-f[1].p[0],u[1].p[1]-f[1].p[1],u[1].p[2]-f[1].p[2])>V(.16,o*3)))for(let p=0;p<3;p+=1)this.oraliq.push([u[p],u[p+1],f[p+1]],[u[p],f[p+1],f[p]])}}text(t,e,i,s,r,o,a={}){return this.words.push([t,e,i,s,r,o,a]),this}drawText(t,e,i,s,r,o,a){if(this.q<.3)return;let l=r/6,c=(a.gap??1.6)*l,h=a.wide??1,d=[...e].map(m=>Il[m]||[]),u=d.map(m=>(m.length?V(...m.flat().map(g=>g[0])):2.4)*l*h),f=u.reduce((m,g)=>m+g+c,-c),p=a.w??r*.17;for(let m of t==="side"?[1,-1]:[1]){let g=-f/2;d.forEach((x,v)=>{for(let y of x){let _=y.map(([R,S])=>[g+R*l*h,s-r/2+S*l]),b=_.map(([R,S])=>t==="rear"?[i+R,S]:[i-R*m,S]),w=[];for(let R=0;R<b.length-1;R+=1){let S=V(1,Math.ceil(tt(b[R+1][0]-b[R][0],b[R+1][1]-b[R][1])/.05));for(let L=0;L<S;L+=1)w.push([K(b[R][0],b[R+1][0],L/S),K(b[R][1],b[R+1][1],L/S)])}w.push(b[b.length-1]);let T=w.map((R,S)=>{let L=w[V(0,S-1)],E=w[N(w.length-1,S+1)],I=tt(E[0]-L[0],E[1]-L[1])||1,z=-(E[1]-L[1])/I*p/2,A=(E[0]-L[0])/I*p/2,M=(S===0?-1:S===w.length-1?1:0)*p*.4,P=(E[0]-L[0])/I*M,D=(E[1]-L[1])/I*M;return[1,-1].map(H=>{let q=R[0]+z*H+P,U=R[1]+A*H+D,Z=t==="side"?m<0:q<0,Y=this.hit(t,t==="side"?q:bt(q),U,a.on);return Y&&{p:Y.p.map((W,J)=>(J===0&&Z?-1:1)*(W+Y.n[J]*(a.up??.004))),n:Y.n.map((W,J)=>J===0&&Z?-W:W)}})});for(let R=0;R<T.length-1;R+=1){let[S,L]=T[R],[E,I]=T[R+1];!S||!L||!I||!E||this.solo.push({p:[S.p,L.p,I.p],n:[S.n,L.n,I.n],m:o},{p:[S.p,I.p,E.p],n:[S.n,I.n,E.n],m:o})}}g+=u[v]+c})}}arch(t,e,i,s,r={}){let o=r.flat??0,a=[],l=-.35,c=Zt(30,this.q,8),h=r.at?(f,p=i)=>r.at(f,p).map((m,g)=>m+[t,e][g]):(f,p=i)=>{let m=ot(f),g=rt(f),x=o?Nt(Nt(bt(m),2+o)+Nt(bt(g),2+o),-1/(2+o)):1;return[t+m*p*x,e+g*p*x]};for(let f=0;f<=c;f+=1)a.push(h(l+(st-2*l)*f/c));let d=a.map(f=>this.hit("side",f[0],f[1],"k")),u=r.in??.3;this.paint("side",[...a,[a[c][0],-.1],[a[0][0],-.1]],null,{on:"k",min:.02,xm:this.D.W/2-u-.06});for(let f=0;f<c;f+=1){let p=d[f],m=d[f+1];if(!p||!m)continue;let g=[ot(l+(st-2*l)*(f+.5)/c),rt(l+(st-2*l)*(f+.5)/c)],x=[0,-g[1],-g[0]],v=(R,S)=>[R.p[0]-S,R.p[1],R.p[2]],y=.03;for(let[R,S,L]of[[0,y,r.lip||"body"],[y,u,"gap"]]){let E=v(p,R),I=v(m,R),z=v(m,S),A=v(p,S);this.t.push({p:[E,I,z],n:[x,x,x],m:L,k:"w"},{p:[E,z,A],n:[x,x,x],m:L,k:"w"})}let _=V(.05,p.p[0]-u),b=[_,e,t],w=[_,p.p[1],p.p[2]],T=[_,m.p[1],m.p[2]];this.t.push({p:[b,w,T],n:[[1,0,0],[1,0,0],[1,0,0]],m:"gap",k:"w"})}if(s){let[f,p,m]=s;this.line("side",fe(0,c,c).map(g=>h(l+.1+(st-2*l-.2)*g/c,i+f/2+.012)),f,p,{up:this.q<.3?0:m,on:"k",step:.05})}return this}floor(t,e=.72){let i=this.g,s=this.D.L,[r,o]=[this.D.wz[0],this.D.wz[this.D.wz.length-1]];i.set(...k.gap);let a=r-s*.1,l=o+Math.min(s*.12,.3);return i.box(this.D.W*e,.04,l-a,0,t+.03,(a+l)/2),this}build(t={}){this.grids={};for(let h of this.lines)this.drawLine(...h);for(let h of this.words)this.drawText(...h);let{g:e}=this,i={...k,...t},s={...Al,...t.shaffof||{}},r=this.tiniq?new Me:null;r&&(r.push(0,0,-this.D.L/2),r.l=[]);let o=new Map,a=new Map;for(let h of this.t){if(r&&(h.k==="g"||h.m==="glass")){let u=a.get(h.m);u||a.set(h.m,u=[]),u.push(h);continue}let d=o.get(h.m);d||o.set(h.m,d=[]),d.push(h)}let l=null,c=(h,d=this.g)=>{for(let[u,f]of h){if(d===r){let[m,g,x,v]=s[u];d.set(m,0,g,x),d.limb=Math.round(v*255)}else{let m=Array.isArray(u)?u:i[u];if(!m)throw new Error(`material yo'q: ${u}`);d.set(...m)}(m=>f===l?m():ht(d,m))(()=>{for(let{p:m,n:g}of f){let[x,v,y]=m,_=[v[0]-x[0],v[1]-x[1],v[2]-x[2]],b=[y[0]-x[0],y[1]-x[1],y[2]-x[2]],w=[_[1]*b[2]-_[2]*b[1],_[2]*b[0]-_[0]*b[2],_[0]*b[1]-_[1]*b[0]];w[0]*(g[0][0]+g[1][0])+w[1]*(g[0][1]+g[1][1])+w[2]*(g[0][2]+g[1][2])<0?d.tri(x,y,v,g[0],g[2],g[1]):d.tri(x,v,y,g[0],g[1],g[2])}})}};ht(e,()=>{for(let[h,d,u]of this.oraliq){let[f,p,m]=[h.p,d.p,u.p],g=[0,1,2].map(y=>p[y]-f[y]),x=[0,1,2].map(y=>m[y]-f[y]),v=(g[1]*x[2]-g[2]*x[1])*h.n[0]+(g[2]*x[0]-g[0]*x[2])*h.n[1]+(g[0]*x[1]-g[1]*x[0])*h.n[2];if(!(tt(...g)<1e-6||tt(...x)<1e-6))for(let y of v<0!==e.flip?[h,u,d]:[h,d,u]){let _=Array.isArray(y.m)?y.m:i[y.m];e.set(..._),e.vtx(...y.p,...y.n)}}}),c(o);for(let h of this.solo)l=[h],c([[h.m,l]]);return r&&c(a,r),this.shisha=r&&r.p.length?Os(r,this.q):null,Os(e,this.q)}};function Os(n,t){let e=n.n,i=n.build();if(t<.45)return i;let s=e.length/3,r=new Int16Array(s*4);for(let o=0;o<s;o+=1)for(let a=0;a<3;a+=1)r[o*4+a]=Math.round(e[o*3+a]*32767);return i.setAttribute("normal",new Lt(r,4,!0)),i}function Bs(n){let t=n.q||1,e=ki(new Me,t),{R:i,w:s,n:r=10,kind:o="spoke"}=n,a=n.rim||i*.72,l=Zt(44,t,10),c={...k,...n.mats||{}},h=A=>e.set(...Array.isArray(A)?A:c[A]),d=(A,M=l)=>{M=N(M,l);let P=A.map((q,U)=>{let Z=A[V(0,U-1)],Y=A[N(A.length-1,U+1)],W=Y[1]-Z[1],J=-(Y[0]-Z[0]),C=tt(W,J)||1;return[W/C,J/C]}),D=(q,U)=>[A[q][1],ot(U)*A[q][0],rt(U)*A[q][0]],H=(q,U)=>[P[q][1],ot(U)*P[q][0],rt(U)*P[q][0]];for(let q=0;q<M;q+=1){let U=q/M*Tt,Z=(q+1)/M*Tt;for(let Y=0;Y<A.length-1;Y+=1)e.tri(D(Y,U),D(Y+1,Z),D(Y+1,U),H(Y,U),H(Y+1,Z),H(Y+1,U)),e.tri(D(Y,U),D(Y,Z),D(Y+1,Z),H(Y,U),H(Y,Z),H(Y+1,Z))}},u=s/2,f=i-a,p=N(.012,f*.12);h("tyre");let m=[];if(t>.5)for(let A of[-.27,0,.27])m.push([i,s*A-.009],[i-.009,s*A-.007],[i-.009,s*A+.007],[i,s*A+.009]);d([[a-.004,-u+.012],[a+f*.3,-u-p],[i-f*.22,-u+.001],[i-.006,-u+.022],...m,[i-.006,u-.022],[i-f*.22,u-.001],[a+f*.3,u+p],[a-.004,u-.012]]),n.wall&&(h(n.wall),d([[a+f*.28,u+p+.001],[a+f*.55,u+p*.8+.001]]));let g=u-.004,x=n.col||"satin",v=n.deep??s*.28,y=n.lip??.012;if(h(n.lipCol||x),d([[a-.004,g-.006],[a+.004,g+.004],[a-y*.6,g+.005],[a-y,g-.004],[a-y-.008,g-.03]]),h(n.barrel||"steel"),d([[a-y-.008,g-.03],[a-.03,g-s*.5],[a-.012,-u+.02]],32),o==="cover"){h(x),d([[a-y,g-.004],[a*.8,g-.02],[a*.62,g-.012],[a*.56,g+.014],[a*.34,g+.022],[.001,g+.026]],36),h("gap");for(let A=0;A<r;A+=1){let M=A/r*Tt;e.push(0,0,0,M,0,0),e.box(.004,a*.1,a*.17,g-.012,a*.72,0),e.pop()}return n.cap&&(h(n.cap),d([[a*.3,g+.022],[a*.27,g+.05],[.001,g+.056]],24)),e.build()}let _=n.hub??.17,b=a*_,w=a-y*.5,T=A=>g-.006-v*Nt(1-A,n.bow??1.6),R=n.wa??.3,S=n.wb??.2,L=n.tk??.045,E=(A,M,P,D,H,q,U,Z)=>{let Y=t<1?1:5,W=fe(0,1,Y).map(J=>{let C=K(P,D,J),F=K(b,w,C),j=K(A,M,J),X=K(H,q,J)*a*.5,et=T(C),pt=ot(j),ft=rt(j),xt=(wt,$t)=>[et+$t,pt*F-ft*wt,ft*F+pt*wt];return[xt(-X,-.006),xt(-X*.72,0),xt(X*.72,0),xt(X,-.006),xt(X*.8,-L),xt(-X*.8,-L)]});for(let J=0;J<Y;J+=1){let C=W[J],F=W[J+1];h(U),e.quad(C[1],C[2],F[2],F[1]),!(t<.3)&&(h(Z||U),e.quad(C[0],C[1],F[1],F[0]),e.quad(C[2],C[3],F[3],F[2]),e.quad(C[3],C[4],F[4],F[3]),e.quad(C[5],C[0],F[0],F[5]))}},I=x,z=n.side||x;for(let A=0;A<r;A+=1){let M=A/r*Tt+(n.turn||0),P=st/r;if(o==="spoke")E(M,M+(n.tw||0),0,1,R,S,I,z);else if(o==="twin")for(let D of[-1,1])E(M+D*P*(n.in??.28),M+D*P*(n.out??.5)+(n.tw||0),0,1,R,S,I,z);else if(o==="Y"){let D=n.fork??.42;E(M,M,0,D+.04,R,R*.9,I,z);for(let H of[-1,1])E(M+H*.02,M+H*P*(n.out??.55),D,1,R*.62,S,I,z)}else if(o==="V")for(let D of[-1,1])E(M,M+D*P*(n.out??.8),0,1,R,S,I,z)}if(o==="disc"&&(h(I),d([[a-y,g-.004],[a*.9,g-.001],[a*.5,g-.012],[a*.2,g-.01]],40),r)){h(z);for(let A=0;A<r;A+=1){let M=A/r*Tt;e.push(0,0,0,M,0,0),e.box(.004,a*.42,a*.045,g-.006,a*.4,0),e.pop()}}if(h(n.hubCol||I),e.cylX(b*1.12,.03,24,T(0)-.012,0,0),h(n.cap||"gloss"),e.cylX(b*.62,.034,20,T(0)-.01,0,0),n.glow&&(h([n.glow,3.2,.3,0]),d([[a-.004,g+.008],[a-.022,g+.01],[a-.03,g+.002]])),n.lock)h(n.lock),e.cylX(b*.5,.05,6,T(0),0,0);else if(o!=="disc"){h("steel");for(let A=0;A<5;A+=1){let M=A/5*Tt;e.cylX(a*.022,.012,6,T(0)+.003,ot(M)*b*.86,rt(M)*b*.86)}}return e.build()}function zs(n,t){let e=ki(new Me,n.q||1),i=n.rim||n.R*.72,s=n.brake??.8,r=n.w*.02;if(e.set(...k.gap),e.cylX(i*.97,.01,28,-n.w*.3,0,0),!s||n.q<.3)return e.build();e.set(...n.discCol?[n.discCol,0,.4,.5]:k.disc),e.cylX(i*s,.03,36,r,0,0),e.set(...k.dark),e.cylX(i*s*.52,.036,24,r,0,0),e.set(n.cal||"#c4161c",0,.3,.2);let o=t?1:-1;for(let a=0;a<7;a+=1){let l=o*(st/2)+(a-3)*.13,c=ot(l),h=rt(l);e.push(r,c*i*s*.84,h*i*s*.84,l),e.box(.085,i*s*.34,i*s*.125,0,-i*s*.17,0),e.pop()}return e.build()}var Gs=(n,t,e)=>Math.exp(-(((n-t)/e)**2)),zn=["#a9a49a",0,.2,.75,0],Vn=["#aeb4be",0,.18,.85,0],ct={};ct.porsche={L:4.52,W:1.852,H:1.298,wz:[1.02,3.47],color:"#dc2626",wheel:[{R:.342,w:.25,rim:.256},{R:.36,w:.31,rim:.27}],rim:{kind:"twin",n:10,wa:.16,wb:.11,in:.2,out:.5,col:"satin",cal:"#c4161c",deep:.05},bot:[[0,.17],[.5,.15],[1.5,.15],[3,.16],[4.1,.2],[4.52,.27]],sh:[[0,.5],[.1,.565],[.3,.68],[.6,.775],[1,.825],[1.4,.85],[1.8,.88],[2.6,.905],[3.1,.935],[3.5,.94],[3.9,.905],[4.25,.85],[4.52,.8]],top:[[0,.5],[.1,.545],[.35,.63],[.7,.71],[1.1,.79],[1.45,.865],[1.8,.9],[3.3,.98],[3.9,.93],[4.25,.86],[4.52,.8]],w:[[0,.84],[.5,.885],[1.02,.905],[1.6,.878],[2.3,.872],[2.9,.895],[3.45,.926],[4,.905],[4.52,.82]],sec:[[0,[.06,.02,0,.01,.06,.12,.2]],[1.02,[.06,.02,0,0,.035,.075,.155]],[2.2,[.075,.04,.012,0,.028,.05,.08]],[3.45,[.06,.02,0,0,.035,.08,.17]],[4.5,[.1,.04,.01,0,.03,.07,.15]]],nose:[[0,.1],[.25,.02],[.45,0],[.7,.03],[.9,.09],[1,.15]],tail:[[0,.17],[.25,.07],[.5,.01],[.75,0],[.92,.03],[1,.08]],front:[.75,.26,3.2],back:[.7,.2,3.4],lk:2.4,cab:{top:[[1.36,.84],[1.55,.955],[1.8,1.1],[2.05,1.225],[2.3,1.287],[2.5,1.298],[2.8,1.278],[3.2,1.185],[3.6,1.055],[4,.935],[4.25,.85]],peak:2.5,w:[[1.3,.74],[1.8,.79],[2.4,.8],[3,.775],[3.6,.7],[4.25,.6]],tum:[[1.4,.5],[2.4,.48],[3.6,.62]],bf:.34,br:.34,crown:.045,r:.1},draw(n,t,e){n.bort(1.02,.342,.378,.016,.13,{tekis:.01}),n.bort(3.47,.36,.398,.026,.2,{tekis:.012}),n.qirra("top",[[.44,.3],[.5,.7],[.62,1.3]],.016,.14,.05,{uch:.12,uch2:0}),n.qirra("side",[[1.4,.39],[2,.345],[2.7,.37],[3.05,.43]],.016,.12,.07),n.qirra("side",[[1.3,.8],[2,.84],[2.8,.875],[3.3,.9]],.008,.05,.12),n.qirra("rear",[[0,.7],[.55,.69],[.9,.665]],.012,.02,.08,{uch:0,uch2:.1}),n.shakl("rear",[[0,.455],[.27,.455],[.29,.6],[0,.6]],-.012,.012,{r:.015}),n.arch(1.02,.342,.378),n.arch(3.47,.36,.398),Mt(n,{rul:2,old:2.52,rang:["#1a1a1e",0,.55,0],tikuv:["#b91c1c",0,.5,0]});let i=[[1.72,.935],[2,1.125],[2.22,1.205],[2.55,1.224],[2.86,1.18],[3.12,1.092],[3.36,.985],[3.28,.957],[2.5,.93]];ut(n,"side",i,{r:.025,h:.01}),n.line("side",at(i,.025),.015,"gloss",{on:"c",closed:!0,up:.005}),n.line("side",[[2.71,.92],[2.74,1.215]],.04,"gloss",{on:"c",up:.002}),ut(n,"front",[[0,.8],[.7,.8],[.735,.845],[.535,1.155],[.42,1.215],[0,1.24]],{r:.03,h:.028}),n.paint("top",[[0,2.92],[.36,2.95],[.47,3.1],[.52,3.55],[.46,3.78],[0,3.83]],"qora",{on:"c",r:.05}),n.paint("top",[[0,2.95],[.35,2.98],[.44,3.12],[.49,3.53],[.43,3.74],[0,3.79]],"glass",{on:"c",r:.05,of:["qora"]}),n.line("side",[[1.63,.885],[1.585,.62],[1.62,.36],[1.7,.27],[2.45,.27],[2.62,.32],[2.74,.5],[2.76,.72],[2.7,.925]],.007,"gap",{smooth:5}),n.line("top",[[0,.27],[.36,.33],[.5,.52],[.57,.9],[.62,1.36]],.007,"gap",{smooth:5,on:"k"}),Rt(n,2.41,.755,"body",.2,{h:.01}),n.line("side",[[1.42,.215],[3.05,.225]],.045,"gloss",{up:.012});let s=Qt(.665,.65,.098,34,.108);n.line("front",s,.012,"gap",{closed:!0,on:"k",s:[0,.9]}),dt(n,"front",s,{in:.045,s:[0,.9],linza:[[.665,.65,.04,"led",1.1]],led:[[.618,.702,.03,.024,"drl"],[.712,.702,.03,.024,"drl"],[.618,.598,.03,.024,"drl"],[.712,.598,.03,.024,"drl"]]}),$(n,"front",[[0,.205],[.36,.205],[.41,.335],[0,.335]],{in:.06,r:.02,yot:3,w:.012}),$(n,"front",[[.46,.2],[.79,.23],[.825,.365],[.47,.362]],{in:.06,r:.02,yot:3,w:.012}),n.paint("front",[[.47,.378],[.81,.384],[.81,.425],[.47,.42]],"gloss",{r:.012,in:.008}),n.line("front",[[.49,.402],[.79,.406]],.014,"drl",{up:.006}),n.line("front",[[0,.188],[.5,.182],[.8,.21]],.028,"gloss",{up:.022}),kt(n,"top",0,.2,.032,"gold",["#7f1d1d",0,.3,.2,0]),dt(n,"rear",[[0,.798],[.6,.798],[.85,.776],[.86,.715],[.55,.74],[0,.762]],{in:.025,r:.008,drl:[[[[0,.782],[.6,.78],[.82,.757]],.016]]}),n.text("rear","PORSCHE",0,.69,.05,"gloss",{gap:3.2,wide:1.2,up:.005}),n.paint("top",[[0,3.88],[.46,3.86],[.46,4.05],[0,4.13]],"gloss",{in:.018,r:.02});for(let r=0;r<11;r+=1)n.line("top",[[.02+r*.041,3.89],[.02+r*.041,4.1-r*.006]],.017,"body",{step:.05,up:.012});n.line("top",[[0,4.19],[.45,4.18],[.66,4.08]],.006,"gap"),n.line("rear",[[0,.845],[.5,.842],[.74,.82]],.016,"gloss",{up:.012}),n.line("rear",[[0,.455],[.5,.46],[.86,.5]],.006,"gap"),n.paint("rear",[[0,.235],[.8,.25],[.78,.39],[.62,.425],[.34,.425],[.31,.36],[0,.36]],"gloss",{r:.02,in:.05}),Jt(t,[.08,.22],4.44,.2,.34,.3),jt(t,[[.42,.325],[.548,.325]],4.4,.052,"steel",.14,{oval:1.06}),n.paint("rear",[[.79,.47],[.86,.48],[.86,.515],[.79,.505]],"redl",{r:.006}),Et(n,.985,1.8,.985,.21,{h:.125,d:.12}),Gn(n,2.95,"gloss"),n.floor(.16)},plate:[[.3,.02],[.5,4.53]]};ct.bmw={L:5,W:1.903,H:1.47,wz:[.89,3.872],color:"#eef2f7",wheel:[{R:.35,w:.275,rim:.268},{R:.354,w:.285,rim:.268}],rim:{kind:"Y",n:10,wa:.15,wb:.09,fork:.46,out:.52,col:["#a8874e",0,.28,.9,0],cal:"#c4161c",deep:.06},bot:[[0,.19],[.5,.16],[1.5,.17],[3.4,.18],[4.4,.2],[5,.25]],sh:[[0,.66],[.05,.76],[.2,.845],[.6,.905],[1,.94],[1.5,.965],[2.2,.985],[3.2,1.01],[3.9,1.035],[4.5,1.05],[4.86,1.055],[5,1.03]],top:[[0,.66],[.05,.79],[.2,.87],[.6,.94],[1,.985],[1.5,1.025],[4.2,1.09],[4.6,1.1],[4.88,1.1],[5,1.05]],w:[[0,.84],[.4,.905],[.89,.93],[1.6,.925],[2.6,.922],[3.4,.928],[3.87,.934],[4.5,.925],[5,.88]],sec:[[0,[.05,.01,0,.01,.03,.06,.11]],[.89,[.05,.02,0,0,.02,.05,.12]],[1.7,[.05,.02,.01,.005,.005,.025,.06]],[3.2,[.05,.02,.01,.005,.005,.025,.06]],[3.9,[.05,.02,0,0,.012,.04,.1]],[5,[.06,.02,0,0,.02,.05,.1]]],nose:[[0,.06],[.2,.015],[.45,0],[.7,.012],[.9,.04],[1,.08]],tail:[[0,.1],[.25,.03],[.45,0],[.7,.025],[.92,.012],[1,.03]],front:[.66,.16,5],back:[.56,.09,5.5],lk:3.4,cab:{top:[[1.4,.96],[1.62,1.085],[1.95,1.268],[2.25,1.395],[2.55,1.456],[2.85,1.47],[3.2,1.452],[3.6,1.375],[3.95,1.26],[4.25,1.135],[4.42,1.06]],peak:2.85,w:[[1.4,.8],[2.2,.835],[3.2,.83],[4,.79],[4.4,.74]],tum:[[1.4,.44],[2.6,.41],[4,.5]],bf:.3,br:.22,crown:.05,r:.07},draw(n,t){n.bort(.89,.35,.385,.02,.12,{tekis:.014}),n.bort(3.872,.354,.392,.02,.15,{tekis:.014}),n.qirra("side",[[1.28,.842],[1.75,.866],[2.6,.894],[3.5,.925],[4.2,.96],[4.8,.985]],[[0,0],[.1,.012],[.75,.014],[1,.01]],.06,.16),n.qirra("side",[[1.42,.42],[2.1,.365],[2.8,.385],[3.36,.5]],.02,.15,.07),n.qirra("top",[[.335,.1],[.4,.5],[.52,.95],[.66,1.42]],.016,.12,.06,{uch:.06,uch2:0}),n.qirra("top",[[.12,.12],[.16,.5],[.24,1],[.3,1.4]],.01,.1,.1,{uch:.06,uch2:.3}),n.qirra("front",[[.44,.6],[.62,.585],[.8,.6],[.93,.66]],.014,.05,.09,{uch:.2}),n.qirra("front",[[0,.485],[.36,.485],[.47,.5]],.016,.03,.07,{uch:0,uch2:.3}),n.qirra("front",[[.44,.22],[.47,.36],[.45,.5]],.02,.05,.05),n.qirra("rear",[[0,.775],[.46,.775],[.95,.8]],.012,.03,.1,{uch:0,uch2:.1}),n.shakl("rear",[[0,.6],[.27,.6],[.3,.745],[0,.745]],-.014,.012,{r:.02}),n.qirra("rear",[[0,.555],[.6,.555],[.95,.59]],.016,.04,.1,{uch:0,uch2:.2}),n.arch(.89,.35,.383),n.arch(3.872,.354,.39),Mt(n,{rul:2.1,old:2.8,orqa:3.62,rang:["#1d1d21",0,.55,0],tikuv:["#a8161c",0,.5,0]}),te(n,{dlo:[[1.74,1.03],[2.12,1.262],[2.42,1.372],[2.85,1.398],[3.25,1.372],[3.62,1.262],[3.98,1.115],[3.88,1.072],[2.8,1.04]],old:[[0,1],[.74,1],[.765,1.05],[.6,1.33],[.52,1.385],[0,1.425]],orqa:[[0,1.115],[.68,1.115],[.7,1.145],[.565,1.345],[.48,1.37],[0,1.4]],ust:[[[2.79,1.04],[2.8,1.4],.085],[[3.6,1.06],[3.55,1.31],.032]],xrom:"gloss"}),n.line("side",[[1.7,.975],[1.655,.75],[1.655,.42],[1.71,.275],[2.6,.27],[2.755,.285],[2.775,.55],[2.765,1.04]],.007,"gap",{smooth:5}),n.line("side",[[2.79,.275],[3.26,.28],[3.4,.42],[3.5,.62],[3.68,.8],[3.8,.95],[3.8,1.06]],.007,"gap",{smooth:5}),Rt(n,2.5,.915),Rt(n,3.49,.945),n.shakl("side",[[1.3,.66],[1.52,.7],[1.57,.82],[1.34,.815]],-.02,.02,{r:.02}),n.paint("side",[[1.325,.7],[1.54,.745],[1.55,.815],[1.345,.81]],"gloss",{r:.015}),n.line("side",[[1.33,.8],[1.56,.822]],.012,"chrome",{up:.006}),n.line("top",[[0,.075],[.38,.09],[.66,.22],[.78,.55],[.8,1],[.79,1.38]],.007,"gap",{smooth:5,on:"k"});for(let i of[.8,.86,.92])n.line("top",[[.24+(i-.8)*.2,i],[.4+(i-.8)*.2,i-.02]],.035,"gloss",{on:"k",up:.002});let e=at([[.018,.515],[.32,.515],[.405,.6],[.39,.735],[.33,.775],[.05,.785],[.018,.76]],.04);$(n,"front",e,{in:.045,tik:8,w:.016,up:.034}),n.line("front",e,.018,["#a8874e",0,.25,.9,0],{closed:!0,up:.01,butun:!0}),dt(n,"front",[[.45,.7],[.5,.635],[.74,.625],[.9,.665],[.925,.75],[.86,.775],[.62,.765]],{in:.055,r:.022,linza:[[.575,.7,.03],[.745,.705,.03]],drl:[[[[.505,.728],[.515,.655],[.655,.648]],.013,["#fff0c8",3,.3,0,0]],[[[.675,.735],[.685,.66],[.83,.662],[.885,.685]],.013,["#fff0c8",3,.3,0,0]]]}),$(n,"front",[[0,.225],[.4,.225],[.44,.3],[.4,.435],[0,.435]],{in:.07,r:.03,yot:3,w:.014,tm:"plastic"}),$(n,"front",[[.5,.235],[.82,.255],[.88,.34],[.87,.5],[.72,.52],[.5,.44]],{in:.08,r:.035,katak:.035}),n.line("front",[[.57,.262],[.66,.37],[.855,.425]],.034,"body",{up:.055,on:"k"}),n.line("front",[[0,.205],[.55,.2],[.84,.225]],.035,"carbon",{up:.035}),kt(n,"top",0,.135,.041,"gloss",["#2f6fb5",0,.2,.3,0]),dt(n,"rear",[[.44,.985],[.43,.9],[.55,.845],[.88,.835],[.98,.86],[.98,.985],[.9,1]],{in:.04,r:.02,s:[4.55,5.1],drl:[[[[.47,.962],[.8,.972],[.888,.958],[.893,.885],[.86,.865],[.56,.872]],.018]],led:[[.66,.915,.3,.03,"redl"]]}),n.line("rear",[[.42,1.02],[.425,.87],[.5,.79],[.47,.6],[0,.6]],.007,"gap"),kt(n,"rear",0,.935,.041,"gloss",["#2f6fb5",0,.2,.3,0]),n.paint("rear",[[0,.2],[.62,.2],[.7,.26],[.66,.46],[.58,.5],[0,.5]],"carbon",{r:.03,in:.1,min:.02,wall:"carbon"}),Jt(t,[.1,.24],4.9,.21,.46,.38),n.shakl("rear",[[.78,.36],[.88,.38],[.89,.58],[.79,.56]],-.02,.02),n.paint("rear",[[.8,.39],[.87,.4],[.875,.56],[.81,.55]],"gloss",{r:.015}),n.paint("rear",[[.75,.56],[.9,.575],[.9,.6],[.75,.585]],"redl",{r:.008}),jt(t,[[.405,.335],[.545,.335]],4.935,.056,"gloss",.22),Xi(n,.78,4.76,4.93,.03),Et(n,.995,1.93,1.085,.235,{m:"carbon",h:.145}),Gn(n,3.42,"gloss"),n.floor(.17)},plate:[[.33,.02],[.665,4.99]]};ct.maybach={L:5.47,W:1.921,H:1.51,wz:[.9,4.296],color:"#1c1917",wheel:[{R:.362,w:.255,rim:.266},{R:.364,w:.285,rim:.266}],rim:{kind:"disc",n:20,col:["#b9bec8",0,.16,.95,0],side:"gap",cal:"#8d949f",cap:"chrome"},bot:[[0,.21],[.5,.19],[4.4,.2],[5.47,.33]],sh:[[0,.62],[.05,.74],[.2,.84],[.6,.92],[1.1,.975],[1.6,1],[2.6,1.015],[3.8,1.03],[4.6,1.02],[5.1,.985],[5.35,.96],[5.47,.9]],top:[[0,.62],[.05,.78],[.2,.885],[.6,.965],[1.1,1.02],[1.6,1.05],[4.7,1.07],[5.1,1.045],[5.36,1.01],[5.47,.9]],w:[[0,.86],[.4,.92],[.9,.945],[1.7,.945],[3.4,.95],[4.3,.96],[4.9,.945],[5.47,.85]],sec:[[0,[.04,.01,0,.01,.04,.08,.15]],[.9,[.06,.02,0,0,.03,.07,.15]],[1.8,[.05,.02,.01,0,.012,.04,.085]],[3.8,[.05,.02,.01,0,.012,.04,.085]],[4.4,[.06,.02,0,0,.03,.07,.15]],[5.47,[.08,.03,0,0,.04,.09,.18]]],nose:[[0,.06],[.2,.01],[.5,0],[.8,.01],[1,.07]],tail:[[0,.14],[.25,.05],[.5,.01],[.8,0],[1,.07]],front:[.7,.2,4],back:[.7,.18,3.8],lk:2.8,lid:(n,t,e)=>t>.1&&t<1.7?.01*Gs(n/e,.5,.08):0,cab:{top:[[1.55,.99],[1.8,1.14],[2.15,1.34],[2.5,1.46],[2.85,1.505],[3.2,1.51],[3.7,1.49],[4.15,1.4],[4.5,1.25],[4.82,1.085],[4.9,1.04]],peak:3.1,w:[[1.5,.81],[2.4,.845],[3.7,.84],[4.5,.79],[4.9,.73]],tum:[[1.5,.43],[2.8,.4],[4.5,.5]],bf:.28,br:.24,crown:.055,r:.09},draw(n,t,e){n.bort(.9,.362,.396,.01,.12),n.bort(4.296,.364,.4,.014,.16),n.qirra("side",[[.7,.862],[1.6,.856],[3,.872],[4.4,.895],[5.2,.885]],[[0,0],[.08,.012],[.9,.012],[1,0]],.08,.1),n.qirra("side",[[1.42,.4],[2.4,.35],[3.4,.36],[3.8,.43]],.014,.12,.06),n.qirra("top",[[.34,.12],[.46,.6],[.58,1.1],[.68,1.55]],.014,.14,.06,{uch:.08,uch2:0}),n.qirra("top",[[.02,.16],[.02,.8],[.02,1.55]],.007,.02,.08,{uch:.05,uch2:0}),n.qirra("rear",[[0,.755],[.5,.755],[.92,.775]],.012,.03,.1,{uch:0,uch2:.1}),n.shakl("rear",[[0,.6],[.27,.6],[.29,.735],[0,.735]],-.012,.012,{r:.015}),n.qirra("rear",[[0,.5],[.6,.5],[.93,.54]],.014,.04,.08,{uch:0,uch2:.2}),n.qirra("front",[[.44,.57],[.7,.565],[.93,.6]],.01,.05,.08,{uch:.2}),n.arch(.9,.362,.396),n.arch(4.296,.364,.4),n.above([[0,.86],[.5,.84],[1.4,.815],[4.6,.85],[5.5,.8]],zn),Mt(n,{rul:2.22,old:2.92,orqa:4.02,oxir:4.62,rang:["#d8cbb4",0,.6,0],torpedo:["#2a2420",0,.6,0],tikuv:["#8b6b45",0,.5,0]}),te(n,{dlo:[[1.98,1.06],[2.34,1.295],[2.65,1.392],[3.1,1.424],[3.65,1.407],[4.05,1.322],[4.34,1.17],[4.24,1.095],[3,1.065]],old:[[0,1.055],[.7,1.055],[.735,1.095],[.595,1.355],[.5,1.41],[0,1.445]],orqa:[[0,1.1],[.65,1.1],[.68,1.13],[.56,1.365],[.47,1.395],[0,1.425]],ust:[[[2.98,1.06],[2.99,1.43],.075],[[4.02,1.08],[3.93,1.37],.045,"gloss"]],xrom:"chrome",xw:.018}),n.line("side",[[1.8,1],[1.72,.8],[1.7,.4],[1.76,.275],[2.8,.275],[2.95,.3],[2.965,1.05]],.007,"gap",{smooth:5}),n.line("side",[[2.985,.285],[3.75,.29],[3.87,.42],[3.97,.62],[4.15,.84],[4.2,1.08]],.007,"gap",{smooth:5}),Rt(n,2.69,.905,"chrome",.22),Rt(n,3.84,.915,"chrome",.22),n.line("side",[[.62,.82],[1.5,.8],[3,.812],[4.5,.832],[5.2,.815]],.006,"chrome",{up:.003}),n.line("side",[[1.36,.295],[3.82,.295]],.022,"chrome",{up:.01}),n.line("top",[[0,.16],[0,1.6]],.01,"chrome",{on:"k",up:.008}),n.line("top",[[0,.085],[.4,.11],[.6,.4],[.74,.9],[.78,1.5]],.007,"gap",{smooth:5,on:"k"});let i=[[0,.445],[.35,.445,.03],[.405,.5,.05],[.385,.8,.04],[.33,.85,.04],[0,.858]];$(n,"front",i,{in:.055,tik:12,x0:1,w:.012,tm:"chrome",up:.045}),n.line("front",at(i,[0,.03,.05,.04,.04,0]),.026,"chrome",{up:.018,butun:!0}),dt(n,"front",[[.45,.805],[.47,.7],[.6,.652],[.88,.7],[.955,.81],[.8,.852],[.55,.842]],{in:.055,r:.025,s:[0,.62],linza:[[.585,.735,.034],[.715,.752,.034]],drl:[[[[.49,.8],[.7,.816],[.9,.8]],.014],[[[.79,.72],[.86,.748],[.9,.79]],.01]]}),$(n,"front",[[0,.235],[.5,.235],[.46,.385],[0,.385]],{in:.06,r:.02,yot:2,w:.012,tm:"chrome"}),$(n,"front",[[.56,.24],[.86,.27],[.89,.42],[.62,.4]],{in:.06,r:.03,yot:2,w:.012,tm:"chrome"}),n.line("front",[[0,.218],[.5,.216],[.87,.25]],.022,"chrome",{up:.018}),B(t,"chrome"),t.push(0,.965,.3),t.ring(.036,.0045,26,6);for(let s of[st/2,st*7/6,-st/6])t.beam([0,0,0],[ot(s)*.036,rt(s)*.036,0],.005,.005);t.pop(),t.cyl(.004,.006,.06,6,0,.885,.3),dt(n,"rear",[[.36,.845],[.62,.8],[.96,.765],[.975,.87],[.8,.912],[.36,.908]],{in:.035,r:.02,s:[4.9,5.5],drl:[[[[.4,.88],[.72,.88],[.925,.845]],.018],[[[.46,.85],[.72,.84],[.925,.8]],.012,"redl"]]}),n.line("rear",[[0,.925],[.36,.925],[.8,.925]],.016,"chrome",{up:.008}),n.line("rear",[[.33,1.01],[.345,.8],[.42,.6],[0,.58]],.006,"gap"),kt(n,"rear",0,.865,.042,"chrome","gloss"),n.paint("rear",[[0,.29],[.8,.3],[.74,.41],[0,.41]],"gloss",{r:.02,in:.03}),n.line("rear",[[0,.425],[.75,.425],[.88,.395]],.016,"chrome",{up:.01}),n.line("rear",[[0,.285],[.6,.285],[.82,.31]],.014,"chrome",{up:.01}),n.paint("rear",[[.44,.315],[.7,.32],[.7,.395],[.44,.395]],"chrome",{r:.02}),n.paint("rear",[[.46,.33],[.68,.335],[.68,.38],[.46,.38]],"gap",{r:.015,in:.04}),Xi(n,.74,5.22,5.36,.014,zn),Et(n,1,2.1,1.105,.225,{m:zn,h:.14}),Gn(n,3.95,zn),n.floor(.19)},plate:[[.33,.02],[.7,5.44]]};ct.phantom={L:5.76,W:2.018,H:1.646,wz:[.87,4.422],color:"#312e81",wheel:[{R:.392,w:.265,rim:.28},{R:.396,w:.295,rim:.28}],rim:{kind:"twin",n:9,wa:.18,wb:.13,in:.24,out:.42,col:["#c3c9d2",0,.14,.95,0],cal:"#8d949f",deep:.03,cap:"chrome"},bot:[[0,.24],[.5,.21],[4.4,.22],[5.76,.36]],sh:[[0,.72],[.05,.88],[.15,.96],[.5,1.01],[1.1,1.055],[1.7,1.08],[3,1.09],[4.2,1.08],[5,1],[5.5,.92],[5.76,.84]],top:[[0,.72],[.05,.95],[.15,1.03],[.5,1.075],[1.1,1.11],[1.7,1.13],[4.8,1.1],[5.2,1.03],[5.6,.95],[5.76,.84]],w:[[0,.9],[.4,.96],[.9,.985],[1.7,.99],[3.5,1],[4.4,1],[5.1,.97],[5.76,.84]],sec:[[0,[.03,.01,0,0,.02,.06,.12]],[.9,[.05,.02,0,0,.025,.06,.14]],[1.8,[.05,.02,.01,0,.012,.04,.09]],[4.2,[.05,.02,.01,0,.02,.05,.1]],[5.76,[.08,.03,0,.01,.06,.11,.2]]],nose:[[0,.05],[.2,.01],[.5,0],[.85,.005],[1,.05]],tail:[[0,.12],[.25,.04],[.45,0],[.8,.06],[1,.15]],front:[.6,.14,5.5],back:[.75,.24,3.4],lk:3,cab:{top:[[1.66,1.06],[1.9,1.24],[2.2,1.44],[2.5,1.57],[2.85,1.635],[3.3,1.646],[3.8,1.625],[4.2,1.54],[4.55,1.38],[4.85,1.19],[4.98,1.1]],peak:3.2,w:[[1.6,.85],[2.4,.885],[3.8,.885],[4.6,.83],[5,.76]],tum:[[1.6,.36],[2.8,.33],[4.6,.45]],bf:.22,br:.26,crown:.055,r:.1},draw(n,t,e){n.bort(.87,.392,.425,.008,.12),n.bort(4.422,.396,.43,.012,.18),n.qirra("side",[[.4,.955],[1.6,.985],[3,.992],[4.4,.965],[5.4,.86]],[[0,0],[.06,.01],[.8,.01],[1,0]],.06,.14),n.qirra("side",[[1.42,.46],[2.4,.41],[3.6,.42],[3.95,.5]],.014,.14,.07),n.qirra("top",[[.3,.06],[.36,.6],[.46,1.2],[.58,1.7]],.016,.12,.06,{uch:.06,uch2:0}),n.qirra("rear",[[0,.655],[.5,.655],[.88,.66]],.012,.03,.08,{uch:0,uch2:.1}),n.shakl("rear",[[0,.555],[.27,.555],[.29,.69],[0,.69]],-.012,.012,{r:.015}),n.qirra("front",[[.32,.585],[.62,.575],[.92,.585]],.012,.05,.08,{uch:.1}),n.arch(.87,.392,.425),n.arch(4.422,.396,.43),Hs(n,.66,1.75,.965,Vn),Mt(n,{rul:2.3,old:2.95,orqa:3.92,oxir:4.55,rang:["#ded6c6",0,.6,0],torpedo:["#26262c",0,.5,0],tikuv:["#4338ca",0,.5,0]}),te(n,{dlo:[[2.08,1.138],[2.38,1.382],[2.62,1.5],[3.1,1.547],[3.55,1.542],[3.85,1.482],[3.98,1.38],[4,1.165],[3,1.142]],r:.045,old:[[0,1.14],[.74,1.14],[.77,1.18],[.65,1.46],[.56,1.53],[0,1.578]],orqa:[[0,1.21],[.55,1.21],[.57,1.25],[.495,1.465],[.42,1.5],[0,1.522]],ust:[[[2.98,1.13],[2.98,1.56],.06,"chrome"]],xrom:"chrome",xw:.02}),n.line("side",[[1.88,1.09],[1.83,.8],[1.83,.42],[1.9,.31],[2.8,.31],[2.95,.33],[2.965,1.13]],.007,"gap",{smooth:5}),n.line("side",[[2.985,.32],[3.78,.32],[3.9,.46],[4,.7],[4.1,.95],[4.12,1.15]],.007,"gap",{smooth:5}),Rt(n,2.7,.93,"chrome",.22,{h:.013}),Rt(n,3.03,.93,"chrome",.22,{h:.013}),n.line("side",[[1.34,.325],[3.92,.325]],.022,"chrome",{up:.012}),n.line("side",[[.45,1],[1.6,1.035],[3,1.045],[4.6,1.005],[5.4,.885]],.005,"chrome",{up:.002,smooth:6}),n.line("top",[[0,.16],[0,1.72]],.01,"chrome",{on:"k",up:.008});let i=[[0,.43],[.285,.43],[.285,.985],[0,1.005]];n.paint("front",i,"mesh",{in:.06}),B(t,"chrome"),ht(t,()=>{t.box(.036,.6,.12,.302,.42,.035);for(let r=0;r<10;r+=1)t.box(.009,.56,.007,.015+r*.0285,.43,-.004)}),t.box(.644,.034,.12,0,.998,.035),t.box(.644,.024,.12,0,.402,.035),t.box(.1,.02,.03,0,.965,-.022),((r,o)=>{B(t,"chrome"),t.cyl(.022,.028,.012,14,0,r,o),t.sphere(.012,0,r+.062,o-.012,10,8),t.beam([0,r+.01,o+.014],[0,r+.055,o-.008],.016,.016);for(let a of[-1,1])t.beam([0,r+.045,o],[a*.045,r+.085,o+.062],.004,.024)})(1.032,.07),dt(n,"front",[[.41,.69],[.84,.705],[.885,.85],[.43,.85]],{in:.05,r:.02,s:[0,.5],linza:[[.55,.775,.038],[.7,.78,.038]],drl:[[[[.44,.715],[.815,.728],[.85,.828],[.46,.828],[.44,.715]],.012]]}),$(n,"front",[[.4,.28],[.86,.29],[.89,.42],[.4,.42]],{in:.05,r:.02,yot:2,w:.012,tm:"chrome"}),$(n,"front",[[0,.28],[.32,.28],[.32,.385],[0,.385]],{in:.04,r:.01,yot:2,w:.01,tm:"chrome"}),n.line("front",[[0,.262],[.5,.257],[.88,.272]],.022,"chrome",{up:.018}),dt(n,"rear",[[.655,.595],[.795,.595],[.805,.85],[.675,.86]],{in:.035,r:.02,s:[5.2,5.8],drl:[[[[.695,.63],[.765,.63],[.775,.815],[.708,.82],[.695,.63]],.016]]}),n.line("rear",at([[.655,.595],[.795,.595],[.805,.85],[.675,.86]],.02),.01,"chrome",{closed:!0,up:.006}),n.line("rear",[[.6,.93],[.61,.54],[0,.52]],.006,"gap"),n.line("rear",[[0,.49],[.7,.49],[.88,.47]],.018,"chrome",{up:.012}),n.paint("rear",[[.34,.36],[.7,.36],[.7,.435],[.34,.435]],"chrome",{r:.02}),n.paint("rear",[[.36,.374],[.68,.374],[.68,.421],[.36,.421]],"gap",{r:.01,in:.04}),n.line("rear",[[0,.82],[.22,.82]],.03,"chrome",{up:.012}),kt(n,"rear",0,.765,.026,"chrome","gloss"),Et(n,1.06,2.2,1.19,.225,{h:.155,m:Vn,leg:"chrome"}),n.floor(.21)},plate:[[.34,0],[.66,5.76]]};ct.tesla={L:4.97,W:1.964,H:1.445,wz:[.94,3.9],color:"#e5e7eb",wheel:[{R:.352,w:.255,rim:.266},{R:.352,w:.285,rim:.266}],rim:{kind:"V",n:5,wa:.24,wb:.12,out:.62,col:["#4b4f57",0,.3,.85,0],cal:"#c4161c",deep:.04},bot:[[0,.2],[.5,.17],[4,.18],[4.97,.33]],sh:[[0,.52],[.08,.63],[.3,.755],[.7,.85],[1.1,.9],[1.6,.93],[2.6,.965],[3.5,1],[4,1.02],[4.5,1.01],[4.85,.985],[4.97,.93]],top:[[0,.52],[.08,.63],[.3,.77],[.7,.885],[1.1,.945],[1.6,.98],[4.2,1.06],[4.6,1.04],[4.88,1.01],[4.97,.93]],w:[[0,.8],[.4,.9],[.94,.955],[1.7,.945],[2.8,.945],[3.9,.982],[4.5,.955],[4.97,.86]],sec:[[0,[.06,.02,0,.02,.08,.13,.2]],[.94,[.06,.02,0,0,.035,.08,.17]],[1.9,[.05,.025,.012,0,.012,.04,.085]],[3.2,[.05,.025,.012,0,.02,.05,.1]],[3.95,[.06,.02,0,0,.03,.08,.17]],[4.97,[.09,.03,0,0,.04,.09,.17]]],nose:[[0,.06],[.25,.01],[.5,0],[.75,.03],[1,.12]],tail:[[0,.17],[.3,.05],[.6,0],[.85,.02],[1,.06]],front:[.75,.24,3.4],back:[.65,.17,4],lk:2.6,cab:{top:[[1.3,.9],[1.6,1.08],[1.95,1.26],[2.3,1.385],[2.65,1.438],[2.9,1.445],[3.3,1.41],[3.7,1.315],[4.1,1.175],[4.45,1.045],[4.55,1]],peak:2.85,w:[[1.3,.81],[2.2,.845],[3.2,.83],[4,.77],[4.55,.68]],tum:[[1.3,.5],[2.6,.46],[4,.56]],bf:.32,br:.28,crown:.05,r:.09},draw(n,t,e){n.bort(.94,.352,.387,.012,.14,{tekis:.01}),n.bort(3.9,.352,.392,.02,.2,{tekis:.012}),n.qirra("side",[[1.3,.835],[2.2,.872],[3.2,.915],[4.3,.955],[4.85,.955]],[[0,0],[.15,.01],[.9,.012],[1,0]],.05,.14),n.qirra("side",[[1.42,.37],[2.3,.315],[3,.33],[3.42,.42]],.018,.13,.07),n.qirra("top",[[.36,.2],[.48,.6],[.6,1],[.7,1.32]],.014,.14,.05,{uch:.12,uch2:0}),n.qirra("rear",[[0,.72],[.5,.715],[.93,.73]],.012,.03,.09,{uch:0,uch2:.1}),n.shakl("rear",[[0,.6],[.27,.6],[.29,.735],[0,.735]],-.012,.012,{r:.015}),n.qirra("front",[[0,.455],[.5,.46],[.9,.53]],.014,.03,.07,{uch:0,uch2:.2}),n.arch(.94,.352,.387),n.arch(3.9,.352,.392),Mt(n,{rul:1.98,old:2.66,orqa:3.42,rang:["#1c1d20",0,.6,0]}),n.where((i,s)=>N(s[1]-.52,i[2]-1.9,3.9-i[2]),"qora",{on:"c"}),te(n,{dlo:[[1.76,.99],[2.07,1.172],[2.38,1.306],[2.8,1.353],[3.2,1.327],[3.6,1.228],[3.94,1.085],[3.86,1.035],[2.8,1.005]],old:[[0,1.01],[.7,1.01],[.735,1.05],[.595,1.255],[.5,1.325],[0,1.37]],orqa:[[0,1.085],[.61,1.085],[.63,1.11],[.54,1.29],[.45,1.325],[0,1.35]],ust:[[[2.72,.98],[2.74,1.38],.07]],xrom:"gloss"}),ut(n,"top",[[0,2.32],[.56,2.36],[.58,3],[.5,3.3],[0,3.38]],{r:.05,h:.015,of:["qora"]}),n.line("side",[[1.62,.945],[1.57,.7],[1.58,.4],[1.65,.27],[2.55,.27],[2.7,.29],[2.715,1]],.006,"gap",{smooth:5}),n.line("side",[[2.735,.28],[3.32,.28],[3.45,.42],[3.55,.65],[3.72,.86],[3.8,1.04]],.006,"gap",{smooth:5}),n.line("side",[[2.48,.86],[2.67,.866]],.024,"body",{up:.004}),n.line("side",[[3.48,.885],[3.67,.892]],.024,"body",{up:.004});for(let[i,s]of[[2.47,.86],[3.47,.885]])n.line("side",at([[i,s-.013],[i+.21,s-.007],[i+.21,s+.019],[i,s+.013]],.012),.004,"gap",{closed:!0});n.line("side",[[1.33,.225],[3.52,.225]],.035,"gloss",{up:.012}),n.line("side",[[1.24,.775],[1.4,.78]],.012,"chrome",{up:.004}),n.line("top",[[0,.16],[.42,.22],[.62,.45],[.7,.9],[.73,1.36]],.006,"gap",{smooth:5,on:"k"}),dt(n,"front",[[.49,.612],[.6,.568],[.87,.64],[.905,.757],[.77,.735],[.56,.672]],{in:.05,r:.018,s:[0,.7],linza:[[.635,.624,.028],[.735,.657,.028]],drl:[[[[.53,.628],[.66,.675],[.8,.722],[.885,.742]],.011],[[[.8,.64],[.862,.672],[.88,.72]],.01]]}),n.paint("front",[[0,.515],[.2,.515],[.3,.535],[.2,.56],[0,.562]],"gloss",{r:.008,in:.006}),kt(n,"front",0,.595,.03,"chrome"),$(n,"front",[[0,.215],[.6,.215],[.68,.33],[0,.35]],{in:.06,r:.02,yot:2,w:.012,tm:"plastic"}),n.paint("front",[[.72,.28],[.845,.31],[.872,.45],[.78,.42]],"gloss",{r:.02,in:.02}),n.line("front",[[0,.195],[.55,.195],[.82,.23]],.026,"gloss",{up:.025}),dt(n,"rear",[[.3,.845],[.62,.8],[.97,.785],[.985,.905],[.87,.942],[.52,.912],[.3,.892]],{in:.035,r:.02,s:[4.55,4.98],drl:[[[[.5,.89],[.7,.905],[.835,.908],[.88,.862],[.835,.82],[.64,.822]],.017]]}),n.line("rear",[[0,.868],[.3,.868]],.026,"chrome",{up:.01}),n.text("rear","TESLA",0,.79,.034,"gloss",{gap:4,wide:1.3,up:.003}),n.paint("rear",[[0,.27],[.74,.29],[.68,.43],[0,.44]],"gloss",{r:.02,in:.06,wall:"gloss"}),Jt(t,[.1,.26,.42],4.86,.27,.4,.34),n.line("rear",[[.34,1.01],[.42,.77],[.46,.575],[0,.555]],.006,"gap"),n.paint("rear",[[.76,.47],[.88,.48],[.88,.505],[.76,.495]],"redl",{r:.006}),Xi(n,.76,4.72,4.9,.026),Et(n,1.02,1.82,1.035,.215,{h:.13}),n.floor(.17)},plate:[[.4,.01],[.68,4.95]]};ct.mercedes={L:4.87,Lb:4.62,W:1.94,H:1.97,wz:[.86,3.75],color:"#111827",wheel:[{R:.398,w:.285,rim:.285},{R:.398,w:.285,rim:.285}],rim:{kind:"twin",n:5,wa:.26,wb:.17,in:.22,out:.5,col:"satin",side:"gloss",cal:"#c4161c",deep:.05},bot:[[0,.42],[.4,.38],[3.9,.4],[4.62,.5]],sh:[[0,1.08],[.1,1.13],[.6,1.155],[1.5,1.175],[4.62,1.19]],top:[[0,1.08],[.1,1.14],[.6,1.165],[1.5,1.185],[4.62,1.2]],w:[[0,.84],[.15,.865],[1.5,.875],[4.4,.875],[4.62,.86]],vk:[0,.06,.3,.6,.92,.97,1],sec:[[0,[.03,.01,0,0,.012,.03,.065]],[4.62,[.03,.01,0,0,.012,.025,.055]]],nose:[[0,.08],[.3,.06],[.5,.13],[.9,.13],[1,.17]],tail:[[0,.06],[.3,.02],[1,.02]],front:[.5,.02,14],back:[.4,.01,16],lk:8,nf:22,lid:(n,t,e)=>t<1.5&&t>.2?.022*(n/e<.62?1:0)*N(1,(t-.2)*6):0,cab:{top:[[1.44,1.13],[1.5,1.22],[1.6,1.48],[1.72,1.8],[1.8,1.9],[1.95,1.948],[2.4,1.965],[4.2,1.965],[4.42,1.94],[4.51,1.84],[4.55,1.5],[4.58,1.13]],peak:3,w:[[1.4,.845],[4.58,.845]],tum:.085,bf:.035,br:.03,crown:.035,r:.05,sq:4,curv:.02},draw(n,t,e){n.arch(.86,.398,.45,[.085,"body",.055]),n.arch(3.75,.398,.45,[.085,"body",.055]),Mt(n,{rul:1.98,old:2.62,orqa:3.4,yuk:!0,peak:2.6,rang:["#1f1f23",0,.6,0],tikuv:["#b91c1c",0,.5,0],pol:.62}),te(n,{r:.035,h:.018,dlo:[[1.76,1.25],[1.9,1.78],[2,1.81],[4.32,1.81],[4.34,1.25]],old:[[0,1.27],[.735,1.27],[.7,1.8],[.66,1.83],[0,1.845]],olds:2.3,orqa:[[0,1.33],[.62,1.33],[.6,1.77],[0,1.78]],ust:[[[2.72,1.24],[2.72,1.82],.09,"body"],[[3.62,1.24],[3.62,1.82],.08,"body"],[[1.76,1.235],[4.36,1.235],.02,"dark"]]}),n.line("side",[[1.58,1.895],[4.5,1.895]],.022,"dark",{on:"c",up:.022}),n.line("side",[[1.68,1.21],[1.66,.47],[2.7,.47],[2.71,1.21]],.009,"gap"),n.line("side",[[2.73,1.21],[2.73,.47],[3.24,.47],[3.33,.72],[3.55,.9],[3.62,1.21]],.009,"gap");for(let[o,a]of[[.62,1.64],[1.7,2.68],[2.76,3.4],[4.12,4.56]])n.line("side",[[o,.955],[a,.955]],.075,"plastic",{up:.022}),n.line("side",[[o+.01,.955],[a-.01,.955]],.02,"satin",{up:.032});for(let[o,a]of[[1.68,1.1],[1.68,.72],[2.72,1.1],[2.72,.72]])n.line("side",[[o,a-.05],[o,a+.05]],.035,"dark",{up:.022});for(let o of[2.46,3.38])Rt(n,o,1.085,"gloss",.19,{h:.014});n.line("side",[[1.34,.43],[3.28,.43]],.09,"plastic",{up:.075}),ht(t,()=>{for(let o of[2.62,2.8])B(t,"chrome"),t.cylX(.04,.18,18,.9,.36,o),B(t,"gap"),t.cylX(.033,.184,16,.9,.36,o)}),n.line("top",[[.56,.18],[.56,1.44]],.009,"gap",{on:"k"}),n.line("top",[[0,1.36],[.5,1.36]],.05,"dark",{on:"k",up:.004}),ht(t,()=>{B(t,"dark"),t.box(.15,.02,.26,.74,1.125,.4),B(t,"gloss"),t.box(.13,.055,.23,.74,1.14,.4,{tx:.84,tz:.84}),B(t,"amber"),t.box(.1,.03,.02,.74,1.15,.284)});let i=[[0,.8],[.4,.8,.02],[.42,.86,.02],[.42,1.04,.02],[.39,1.075,.02],[0,1.075]];$(n,"front",i,{in:.06,tik:8,w:.02,tm:"chrome",up:.045}),n.line("front",at(i,[0,.02,.02,.02,.02,0]),.02,"gloss",{up:.018,butun:!0});let s=n.hit("front",.15,.94,void 0,!0),r=(s?s.p[2]:.12)-.012;B(t,"chrome"),t.push(0,.94,r),t.ring(.095,.01,34,7);for(let o of[st/2,st*7/6,-st/6])t.beam([0,0,0],[ot(o)*.092,rt(o)*.092,0],.016,.012);t.pop(),n.line("front",Qt(.645,.93,.125,34),.022,"gloss",{closed:!0,up:.014}),dt(n,"front",Qt(.645,.93,.114,34),{in:.06,linza:[[.645,.93,.052,"led",1]],led:[[.645,.985,.1,.012,"qaytar"],[.645,.875,.1,.012,"qaytar"]],drl:[[Qt(.645,.93,.098,32).concat([Qt(.645,.93,.098,32)[0]]),.015]]}),$(n,"front",[[0,.46],[.42,.46],[.42,.64],[0,.64]],{in:.07,r:.02,yot:2,w:.014,tm:"satin"}),$(n,"front",[[.5,.47],[.78,.49],[.8,.66],[.52,.66]],{in:.07,r:.03,yot:2,w:.014,tm:"satin"}),n.line("front",[[0,.43],[.8,.44]],.035,"satin",{up:.02}),n.line("front",[[0,.72],[.86,.72]],.008,"gap"),n.line("rear",[[.68,1.9],[.7,.62],[0,.62]],.009,"gap"),n.line("rear",[[0,.54],[.86,.54]],.1,"body",{up:.05}),dt(n,"rear",[[.61,.59],[.845,.59],[.845,.735],[.61,.735]],{in:.025,r:.015,drl:[[[[.635,.702],[.82,.702]],.024],[[[.635,.62],[.82,.62]],.018,"amber"]]}),n.line("rear",[[.69,1.3],[.72,1.3]],.1,"dark",{up:.02}),B(t,"gloss"),t.cylZ(.405,.19,48,0,1.02,4.7),B(t,"body"),t.cylZ(.33,.2,48,0,1.02,4.705),B(t,"chrome"),t.push(0,1.02,4.8),t.ring(.392,.016,48,6),t.ring(.07,.007,28,5,0,0,.008);for(let o of[st/2,st*7/6,-st/6])t.beam([0,0,.008],[ot(o)*.068,rt(o)*.068,.008],.01,.008);t.pop(),Et(n,1.04,1.78,1.4,.235,{h:.2,d:.13,e:.42,qiya:.12,yb:1.24,b:[.94,1.36,1.8]}),n.floor(.38)},plate:[[.7,.06],[.56,4.69]]};ct.range={L:5.05,W:2,H:1.87,wz:[.88,3.877],color:"#14532d",wheel:[{R:.402,w:.285,rim:.292},{R:.402,w:.285,rim:.292}],rim:{kind:"twin",n:5,wa:.3,wb:.2,in:.24,out:.56,col:"satin",side:"gloss",cal:"#101114",deep:.03},bot:[[0,.33],[.4,.27],[4.1,.28],[5.05,.44]],sh:[[0,.78],[.05,.93],[.2,1.03],[.6,1.09],[1.2,1.125],[1.7,1.145],[3,1.165],[4.4,1.18],[4.95,1.18],[5.05,1.13]],top:[[0,.78],[.05,.97],[.2,1.075],[.6,1.13],[1.2,1.165],[1.7,1.19],[5,1.2],[5.05,1.13]],w:[[0,.9],[.4,.965],[.9,.985],[2,.985],[3.9,1],[4.6,.975],[5.05,.88]],sec:[[0,[.03,.01,0,0,.02,.05,.11]],[.9,[.05,.015,0,0,.015,.045,.11]],[2,[.05,.02,.005,0,.012,.03,.075]],[3.9,[.05,.015,0,0,.012,.03,.08]],[5.05,[.05,.02,0,0,.02,.04,.09]]],nose:[[0,.08],[.2,.02],[.5,0],[.85,.01],[1,.07]],tail:[[0,.16],[.25,.04],[.5,.01],[1,.04]],front:[.65,.16,5],back:[.6,.14,4.5],lk:4,cab:{top:[[1.4,1.13],[1.62,1.27],[1.92,1.49],[2.2,1.69],[2.42,1.8],[2.7,1.85],[3.1,1.87],[3.8,1.86],[4.4,1.82],[4.68,1.77],[4.78,1.68],[4.9,1.42],[4.97,1.14]],peak:3.1,w:[[1.4,.85],[2.4,.885],[4.2,.875],[4.7,.845],[4.97,.7]],tum:[[1.4,.24],[4.2,.23],[5,.26]],bf:.22,br:.2,crown:.05,r:[[4,.075],[4.6,.15]],ns:72,nt:34,curv:.08},draw(n,t,e){n.bort(.88,.402,.432,.01,.1),n.bort(3.877,.402,.432,.012,.14),n.qirra("side",[[.3,.985],[1.2,1.045],[2.6,1.075],[4,1.09],[4.95,1.085]],[[0,0],[.08,.01],[.95,.01],[1,0]],.05,.1),n.qirra("side",[[1.42,.55],[2.2,.5],[3,.51],[3.4,.57]],.014,.12,.06),n.qirra("top",[[.5,.1],[.58,.6],[.68,1.4]],.014,.1,.05,{uch:.06,uch2:0}),n.qirra("front",[[0,.72],[.5,.715],[.95,.745]],.014,.04,.08,{uch:0,uch2:.1}),n.qirra("rear",[[0,.855],[.5,.855],[.93,.86]],.01,.03,.08,{uch:0,uch2:.1}),n.shakl("rear",[[0,.625],[.28,.625],[.3,.77],[0,.77]],-.012,.012,{r:.015}),n.arch(.88,.402,.432),n.arch(3.877,.402,.432),n.where((i,s)=>V(s[1]-.62,N(i[1]-1.66,s[1]-.12)),"gloss",{on:"c"}),n.where(i=>N(i[2]-4.45,i[1]-1.21),"gloss",{on:"c"}),Mt(n,{rul:2.1,old:2.8,orqa:3.68,yuk:!0,oxir:4.62,peak:2.9,rang:["#d9d2c4",0,.6,0],torpedo:["#232327",0,.6,0],pol:.5}),te(n,{r:.02,dlo:[[1.9,1.228],[2.24,1.494],[2.52,1.69],[2.75,1.735],[4.46,1.708],[4.57,1.61],[4.63,1.243]],old:[[0,1.215],[.76,1.215],[.79,1.26],[.705,1.65],[.64,1.725],[0,1.775]],orqa:[[0,1.265],[.725,1.265],[.69,1.59],[.63,1.645],[0,1.68]],ust:[[[2.92,1.21],[2.93,1.75],.1],[[3.93,1.21],[3.86,1.74],.08]],xrom:"gloss"}),ut(n,"top",[[0,2.62],[.52,2.66],[.54,3.9],[0,3.95]],{r:.04,h:.015,of:["gloss"]}),n.line("side",[[1.78,1.16],[1.74,.9],[1.76,.45],[2.9,.42],[2.92,1.21]],.007,"gap"),n.line("side",[[2.94,.42],[3.36,.42],[3.45,.62],[3.62,.84],[3.86,.98],[3.92,1.21]],.007,"gap",{smooth:4});for(let[i,s]of[[2.6,1.025],[3.6,1.035]])n.line("side",at([[i,s-.015],[i+.24,s-.012],[i+.24,s+.018],[i,s+.015]],.014),.004,"gap",{closed:!0});n.paint("side",[[1.63,.52],[1.7,.52],[1.7,1.06],[1.63,1.06]],"gloss",{r:.01,in:.006}),n.line("side",[[1.665,.56],[1.665,1.02]],.014,"satin",{up:.012}),n.line("side",[[1.36,.36],[3.42,.36]],.055,"gloss",{up:.018}),n.line("side",[[1.4,.455],[3.3,.455]],.006,"chrome"),n.line("top",[[0,.125],[.6,.14],[.8,.3],[.83,.8],[.82,1.36]],.007,"gap",{on:"k",smooth:4}),n.text("top","RANGE ROVER",0,.2,.055,"satin",{gap:4,on:"k",up:.004}),$(n,"front",[[0,.8],[.47,.8],[.5,.86],[.49,.935],[0,.955]],{in:.035,r:.015,yot:4,w:.012,tm:"satin",up:.028}),dt(n,"front",[[.53,.8],[.86,.815],[.965,.86],[.968,.94],[.8,.957],[.54,.945]],{in:.045,r:.02,s:[0,.52],linza:[[.605,.868,.026],[.69,.872,.026],[.775,.876,.026]],drl:[[[[.56,.927],[.84,.938],[.93,.9],[.93,.85]],.011]]}),$(n,"front",[[0,.39],[.62,.39],[.72,.52],[.61,.61],[0,.61]],{in:.07,r:.025,yot:5,w:.012,tm:"plastic"}),n.line("front",[[0,.505],[.69,.51]],.026,"body",{up:.06}),n.line("front",[[0,.365],[.6,.365],[.84,.41]],.034,"satin",{up:.02}),n.paint("front",[[.76,.5],[.9,.53],[.92,.64],[.78,.62]],"gloss",{in:.03,r:.015}),n.paint("rear",[[0,.92],[.905,.92],[.905,.99],[0,1]],"gloss",{r:.01,in:.008}),dt(n,"rear",[[.795,.715],[.885,.715],[.885,1.005],[.795,1.005]],{in:.03,r:.015,drl:[[[[.84,.74],[.84,.98]],.03]]}),n.line("rear",[[.36,.955],[.79,.955]],.01,"redl",{up:.004}),n.text("rear","RANGE ROVER",0,.957,.04,"satin",{gap:3.4,up:.004}),n.paint("rear",[[0,.45],[.8,.45],[.88,.56],[0,.56]],"gloss",{r:.02,in:.03}),n.line("rear",[[.76,1.19],[.78,.6],[0,.6]],.007,"gap"),n.line("rear",[[0,1.725],[.6,1.7]],.014,"red",{on:"c",up:.004}),B(t,"gloss"),t.box(1.26,.045,.26,0,1.735,4.66,{tz:.9}),n.line("rear",[[.5,.5],[.72,.505]],.03,"gap"),Et(n,1.08,2.02,1.31,.235,{h:.175,d:.13,m:"gloss",yb:1.2}),Gn(n,4.25,"gloss"),n.floor(.28)},plate:[[.66,0],[.74,5.05]]};ct.rolls={L:5.34,W:2,H:1.835,wz:[.9,4.195],color:"#1e1b4b",wheel:[{R:.404,w:.275,rim:.29},{R:.408,w:.305,rim:.29}],rim:{kind:"twin",n:7,wa:.24,wb:.16,in:.24,out:.46,col:["#c3c9d2",0,.14,.95,0],cal:"#8d949f",deep:.03,cap:"chrome"},bot:[[0,.32],[.4,.27],[4.4,.28],[5.34,.42]],sh:[[0,.82],[.05,1],[.15,1.08],[.5,1.13],[1.1,1.17],[1.7,1.185],[4.4,1.18],[5,1.14],[5.25,1.1],[5.34,1.02]],top:[[0,.82],[.05,1.06],[.15,1.14],[.5,1.19],[1.1,1.22],[1.7,1.235],[5,1.17],[5.25,1.13],[5.34,1.02]],w:[[0,.9],[.35,.96],[.9,.98],[2,.985],[4.2,1],[4.8,.97],[5.34,.86]],sec:[[0,[.03,.01,0,0,.015,.045,.1]],[.9,[.05,.015,0,0,.02,.05,.12]],[2,[.05,.02,.005,0,.012,.035,.08]],[4.2,[.05,.015,0,0,.02,.045,.1]],[5.34,[.06,.02,0,0,.03,.07,.14]]],nose:[[0,.05],[.2,.01],[.5,0],[.85,.005],[1,.05]],tail:[[0,.14],[.25,.04],[.5,0],[.85,.02],[1,.08]],front:[.6,.12,6],back:[.65,.17,4.2],lk:3.4,cab:{top:[[1.56,1.16],[1.8,1.34],[2.06,1.53],[2.34,1.7],[2.6,1.79],[2.95,1.83],[3.4,1.835],[4.1,1.8],[4.45,1.73],[4.66,1.6],[4.86,1.36],[5,1.14]],peak:3.3,w:[[1.5,.86],[2.4,.885],[4.2,.875],[5,.8]],tum:[[1.5,.28],[4.2,.26],[5,.3]],bf:.2,br:.16,crown:.055,r:[[3.9,.09],[4.55,.15]],ns:72,nt:34,curv:.08},draw(n,t,e){n.bort(.9,.404,.438,.01,.12),n.bort(4.195,.408,.444,.014,.16),n.qirra("side",[[.4,1.055],[1.6,1.095],[3.2,1.105],[4.6,1.075],[5.1,1]],[[0,0],[.08,.01],[.85,.01],[1,0]],.05,.12),n.qirra("side",[[1.46,.53],[2.4,.475],[3.3,.49],[3.7,.57]],.016,.14,.07),n.qirra("top",[[.32,.06],[.4,.6],[.52,1.1],[.62,1.6]],.016,.12,.06,{uch:.06,uch2:0}),n.qirra("rear",[[0,.775],[.5,.775],[.88,.78]],.012,.03,.08,{uch:0,uch2:.1}),n.shakl("rear",[[0,.65],[.27,.65],[.29,.79],[0,.79]],-.012,.012,{r:.015}),n.qirra("front",[[.34,.69],[.62,.68],[.92,.69]],.012,.05,.08,{uch:.1}),n.arch(.9,.404,.438),n.arch(4.195,.408,.444),Hs(n,.66,1.64,1.075,Vn),Mt(n,{rul:2.24,old:2.92,orqa:3.86,yuk:!0,oxir:4.7,peak:3,rang:["#ddd3c0",0,.6,0],torpedo:["#26262c",0,.5,0],pol:.5}),te(n,{r:.035,dlo:[[2.02,1.248],[2.32,1.494],[2.58,1.66],[2.9,1.706],[4.1,1.686],[4.35,1.592],[4.45,1.42],[4.41,1.255]],old:[[0,1.25],[.75,1.25],[.785,1.295],[.69,1.62],[.61,1.7],[0,1.75]],orqa:[[0,1.28],[.65,1.28],[.61,1.55],[.52,1.63],[0,1.66]],ust:[[[2.98,1.24],[2.98,1.72],.055,"chrome"],[[4.02,1.25],[3.96,1.7],.045,"chrome"]],xrom:"chrome",xw:.02}),n.line("side",[[1.86,1.19],[1.82,.8],[1.84,.44],[2.94,.42],[2.965,1.24]],.007,"gap"),n.line("side",[[2.985,.42],[3.62,.42],[3.72,.62],[3.88,.88],[4.02,1.06],[4.06,1.25]],.007,"gap",{smooth:4}),Rt(n,2.7,1.05,"chrome",.22,{h:.013}),Rt(n,3.03,1.05,"chrome",.22,{h:.013}),n.line("side",[[1.4,.39],[3.7,.39]],.022,"chrome",{up:.012}),n.line("side",[[.45,1.105],[1.6,1.15],[3.4,1.16],[4.6,1.13],[5.1,1.045]],.005,"chrome",{up:.002,smooth:5}),n.line("top",[[0,.16],[0,1.62]],.01,"chrome",{on:"k",up:.008});let i=[[0,.52],[.295,.52],[.295,1.075],[0,1.09]];n.paint("front",i,"mesh",{in:.06}),B(t,"chrome"),ht(t,()=>{t.box(.038,.6,.12,.312,.5,.035);for(let s=0;s<10;s+=1)t.box(.009,.56,.007,.0155+s*.0295,.52,-.004)}),t.box(.666,.036,.12,0,1.083,.035),t.box(.666,.026,.12,0,.487,.035);{B(t,"chrome"),t.cyl(.022,.028,.012,14,0,1.12,.07),t.sphere(.012,0,1.12+.062,.07-.012,10,8),t.beam([0,1.12+.01,.07+.014],[0,1.12+.055,.07-.008],.016,.016);for(let o of[-1,1])t.beam([0,1.12+.045,.07],[o*.045,1.12+.085,.07+.062],.004,.024)}dt(n,"front",[[.43,.79],[.845,.8],[.885,.95],[.44,.95]],{in:.05,r:.02,s:[0,.5],linza:[[.565,.873,.04],[.715,.877,.04]],drl:[[[[.455,.815],[.82,.824],[.852,.928],[.468,.928],[.455,.815]],.012]]}),$(n,"front",[[.42,.39],[.84,.4],[.88,.54],[.44,.53]],{in:.06,r:.02,yot:2,w:.012,tm:"chrome"}),$(n,"front",[[0,.37],[.34,.37],[.34,.465],[0,.465]],{in:.05,r:.015,yot:2,w:.01,tm:"chrome"}),n.line("front",[[0,.345],[.5,.345],[.86,.37]],.024,"chrome",{up:.018}),dt(n,"rear",[[.67,.73],[.805,.73],[.81,1.01],[.685,1.01]],{in:.035,r:.02,s:[4.8,5.4],drl:[[[[.705,.765],[.775,.765],[.778,.975],[.715,.975],[.705,.765]],.016]]}),n.line("rear",at([[.67,.73],[.805,.73],[.81,1.01],[.685,1.01]],.02),.01,"chrome",{closed:!0,up:.006}),n.line("rear",[[.62,1.13],[.63,.63],[0,.61]],.007,"gap"),n.line("rear",[[0,.575],[.6,.575],[.86,.55]],.018,"chrome",{up:.012}),n.paint("rear",[[.4,.44],[.74,.445],[.74,.53],[.4,.525]],"chrome",{r:.02}),n.paint("rear",[[.42,.454],[.72,.459],[.72,.516],[.42,.511]],"gap",{r:.012,in:.04}),n.line("rear",[[0,.96],[.24,.96]],.03,"chrome",{up:.014}),kt(n,"rear",0,.905,.026,"chrome","gloss"),Et(n,1.08,2.15,1.315,.23,{h:.165,m:Vn,leg:"chrome"}),n.floor(.28)},plate:[[.45,0],[.76,5.33]]};ct.jiguli={L:4.166,W:1.611,H:1.44,wz:[.66,3.084],color:"#16a34a",wheel:[{R:.292,w:.175,rim:.178},{R:.292,w:.175,rim:.178}],rim:{kind:"cover",n:10,col:["#aab0b9",0,.3,.8,0],cap:"chrome",brake:0,lipCol:"chrome"},bot:[[0,.36],[.3,.3],[.9,.24],[3,.24],[3.8,.32],[4.166,.42]],sh:[[0,.82],[.08,.85],[.6,.875],[1.4,.895],[3,.9],[4,.885],[4.166,.85]],top:[[0,.82],[.08,.865],[.6,.905],[1.4,.935],[3,.945],[3.5,.935],[4.05,.915],[4.166,.85]],w:[[0,.765],[.5,.785],[2,.795],[3.4,.785],[4.166,.75]],vk:[0,.12,.34,.6,.76,.92,1],hard:[4],sec:[[0,[.06,.02,0,0,.004,.022,.05]],[2,[.075,.035,.01,0,0,.026,.05]],[4.166,[.06,.02,0,0,.004,.022,.05]]],nose:[[0,.1],[.3,.05],[.55,.02],[.9,.005],[1,.04]],tail:[[0,.1],[.3,.04],[.6,.01],[.9,0],[1,.04]],front:[.42,.03,9],back:[.42,.03,9],lk:6,lid:(n,t,e)=>t>.1&&t<1.35?.016*Gs(n/e,0,.55):0,cab:{top:[[1.3,.9],[1.36,.945],[1.52,1.1],[1.72,1.3],[1.83,1.385],[1.98,1.425],[2.3,1.44],[2.7,1.425],[2.86,1.39],[2.97,1.3],[3.12,1.1],[3.26,.92]],peak:2.3,w:[[1.3,.7],[1.9,.715],[2.8,.71],[3.26,.67]],tum:[[1.3,.2],[2.8,.2],[3.26,.24]],bf:.1,br:.1,crown:.045,r:.055,sq:3,curv:.05},draw(n,t,e){n.bort(.66,.292,.325,.008,.05,{flat:.6}),n.bort(3.084,.292,.318,.006,.05,{flat:.8}),n.qirra("side",[[.06,.8],[1.4,.815],[3,.818],[4.1,.805]],.01,.03,.05,{uch:0,uch2:0}),n.qirra("side",[[.3,.46],[1.5,.455],[2.9,.455],[4,.47]],.008,.05,.06),n.qirra("top",[[.4,.06],[.42,.6],[.46,1.25]],.01,.05,.05,{uch:.04,uch2:0}),n.arch(.66,.292,.325,null,{flat:.6}),n.arch(3.084,.292,.318,null,{flat:.8}),Mt(n,{rul:1.66,old:2.12,orqa:2.86,oxir:3.04,peak:2.3,rang:["#3b2a20",0,.75,0],torpedo:["#19191b",0,.7,0]}),te(n,{r:.022,dlo:[[1.63,.955],[1.79,1.15],[1.95,1.315],[2.1,1.35],[2.68,1.345],[2.84,1.3],[3.02,.965]],old:[[0,.945],[.615,.945],[.645,.98],[.575,1.32],[.53,1.36],[0,1.385]],orqa:[[0,.985],[.565,.985],[.59,1.01],[.52,1.31],[.48,1.345],[0,1.37]],ust:[[[2.3,.945],[2.31,1.37],.065,"body"],[[2.79,.955],[2.7,1.36],.03,"body"],[[1.86,.955],[1.86,1.24],.014,"chrome"]],xrom:"chrome"}),n.line("front",[[0,.945],[.615,.945],[.645,.98],[.575,1.32],[.53,1.36],[0,1.385]],.014,"chrome",{on:"c",up:.004}),n.line("side",[[1.5,.91],[1.45,.7],[1.46,.33],[2.28,.33],[2.29,.93]],.007,"gap"),n.line("side",[[2.31,.33],[2.66,.33],[2.74,.48],[2.9,.62],[3,.66],[3.06,.93]],.007,"gap"),Rt(n,2.07,.79,"chrome",.13),Rt(n,2.85,.79,"chrome",.13),n.line("side",[[.1,.668],[4.08,.668]],.018,"chrome",{up:.008}),n.line("side",[[1.05,.285],[2.72,.285]],.02,"chrome",{up:.005}),n.line("top",[[0,.1],[.62,.11],[.66,.2],[.68,1.28]],.007,"gap",{on:"k"}),n.line("rear",[[.6,.91],[.6,.885]],.007,"gap"),n.line("top",[[.62,4.06],[.62,3.34]],.007,"gap",{on:"k"});let i=[[0,.515],[.7,.515],[.715,.53],[.715,.745],[.7,.76],[0,.76]];n.paint("front",i,"dark",{in:.03});for(let s=0;s<9;s+=1)n.line("front",[[0,.54+s*.025],[.33,.54+s*.025]],.009,"satin",{up:.012});for(let s=0;s<8;s+=1)n.line("front",[[.02+s*.042,.525],[.02+s*.042,.75]],.006,"dark",{up:.016});n.line("front",i,.018,"chrome",{up:.012}),n.line("front",[[.345,.52],[.345,.755]],.014,"chrome",{up:.012}),ht(t,()=>{for(let[s,r]of[[.445,.08],[.615,.08]]){t.set(...k.chrome),t.cylZ(r+.012,.05,30,s,.638,.04),t.set(...k.qaytar),t.cylZ(r,.056,30,s,.638,.038),t.set(...k.lens),t.cylZ(r*.78,.058,26,s,.638,.0375),t.set(...k.bulb),t.cylZ(r*.36,.06,18,s,.638,.037),t.set(...k.lens);for(let o of[-.66,-.33,0,.33,.66]){let a=r*1.9*(1-o*o)**.5;t.box(.0035,a,.003,s+o*r,.638-a/2,-.0065)}}}),n.paint("front",[[.4,.465],[.56,.465],[.56,.505],[.4,.505]],"amber",{r:.008}),n.paint("front",[[.57,.465],[.68,.465],[.68,.505],[.57,.505]],"white",{r:.008}),n.line("front",[[0,.805],[.12,.805]],.022,"chrome",{up:.01}),Vs(t,.02,.385,.8,.125,"chrome"),Vs(t,4.146,.4,.79,.125,"chrome",!0),ht(t,()=>{t.set(...k.rubber),t.box(.045,.13,.03,.34,.355,-.075),t.box(.045,.13,.03,.4,.37,4.24)}),n.paint("rear",[[.36,.56],[.735,.56],[.735,.735],[.36,.735]],"chrome",{r:.012}),n.line("rear",at([[.367,.567],[.729,.567],[.729,.728],[.367,.728]],.012),.012,"chrome",{closed:!0,up:.012}),n.paint("rear",[[.375,.575],[.49,.575],[.49,.72],[.375,.72]],"white",{r:.006}),n.paint("rear",[[.495,.575],[.625,.575],[.625,.72],[.495,.72]],"redl",{r:.006}),n.line("rear",[[.51,.648],[.61,.648]],.09,"red"),n.paint("rear",[[.63,.575],[.722,.575],[.722,.72],[.63,.72]],"amber",{r:.006}),n.line("rear",[[0,.755],[.35,.755]],.016,"chrome",{up:.006}),n.line("rear",[[0,.545],[.35,.545]],.012,"chrome",{up:.006}),B(t,"steel"),t.cylZ(.022,.5,14,.42,.33,3.95),B(t,"gap"),t.cylZ(.017,.504,12,.42,.33,3.952),n.paint("side",[[.3,.72],[.4,.72],[.4,.755],[.3,.755]],"amber",{r:.008});for(let s of[-.34,.22])B(t,"dark"),t.beam([s,.955,1.4],[s+.36,1.02,1.475],.01,.01);Et(n,.87,1.66,1.04,.15,{h:.095,d:.06,m:"chrome",leg:"chrome",past:null,e:.5,yb:.93}),n.floor(.22)},plate:[[.33,-.06],[.66,4.17]]};ct.damas={L:3.485,W:1.4,H:1.905,wz:[.6,2.44],color:"#38bdf8",wheel:[{R:.277,w:.165,rim:.16},{R:.277,w:.165,rim:.16}],rim:{kind:"cover",n:9,col:["#a7adb6",0,.35,.75,0],cap:"dark",brake:0},bot:[[0,.3],[.2,.26],[3.2,.28],[3.485,.33]],sh:[[0,.92],[.05,.97],[.2,1],[3.4,1.02],[3.485,1]],top:[[0,.92],[.05,.985],[.2,1.03],[3.4,1.04],[3.485,1]],w:[[0,.665],[.4,.69],[3,.7],[3.485,.675]],vk:[0,.12,.35,.62,.72,.92,1],hard:[4],sec:[[0,[.03,.008,0,0,.004,.014,.03]],[3.485,[.03,.008,0,0,.004,.014,.03]]],nose:[[0,.02],[.2,0],[.5,.005],[.8,.03],[1,.07]],tail:[[0,.03],[.2,.01],[.9,0],[1,.01]],front:[.38,.06,5.5],back:[.3,.03,9],lk:6,ns:34,cab:{top:[[.07,.97],[.14,1.04],[.28,1.26],[.44,1.52],[.56,1.7],[.68,1.8],[.9,1.865],[1.4,1.9],[2.4,1.905],[3.1,1.89],[3.32,1.85],[3.41,1.74],[3.45,1.4],[3.47,.99]],peak:2,w:[[.07,.62],[.5,.675],[3.2,.685],[3.47,.655]],tum:[[0,.085],[3.4,.08]],bf:.14,br:.05,crown:.055,r:.075,sq:3,curv:.03},draw(n,t,e){n.bort(.6,.277,.325,.01,.06),n.bort(2.44,.277,.325,.01,.06),n.qirra("side",[[.1,.9],[1.3,.915],[3.35,.915]],.009,.03,.06,{uch:0,uch2:0}),n.shakl("side",[[2.32,.8],[3.2,.8],[3.2,.87],[2.32,.87]],-.006,.012,{r:.02}),n.shakl("rear",[[0,.6],[.46,.6],[.46,.86],[0,.86]],-.008,.015,{r:.03}),n.arch(.6,.277,.325),n.arch(2.44,.277,.325),Mt(n,{rul:.74,old:1.16,orqa:2.02,yuk:!0,peak:1.2,x:.33,oxir:3.36,rang:["#4b5563",0,.85,0],torpedo:["#26272b",0,.7,0],pol:.56}),n.tiniq&&(B(t,["#4b5563",0,.85,0]),t.box(1.12,.13,.44,0,1,2.76),t.box(1.12,.52,.11,0,1.08,2.98,{sz:.1,tz:.8})),te(n,{r:.035,dlo:[[.4,1.07],[.6,1.4],[.8,1.66],[.92,1.7],[3.18,1.7],[3.26,1.66],[3.29,1.08]],old:[[0,1.05],[.56,1.05],[.585,1.09],[.545,1.62],[.5,1.69],[0,1.72]],olds:1.2,orqa:[[0,1.1],[.52,1.1],[.54,1.13],[.505,1.62],[.46,1.675],[0,1.685]],ust:[[[1.33,1.06],[1.33,1.72],.1,"body"],[[2.27,1.06],[2.27,1.72],.085,"body"],[[.71,1.07],[.72,1.6],.028,"dark"],[[1.8,1.07],[1.8,1.7],.02,"dark"]]}),n.line("side",at([[.4,1.07],[.6,1.4],[.8,1.66],[.92,1.7],[3.18,1.7],[3.26,1.66],[3.29,1.08]],.035),.018,"rubber",{on:"c",closed:!0,up:.004}),n.line("front",at([[0,1.05],[.56,1.05],[.585,1.09],[.545,1.62],[.5,1.69],[0,1.72]],[0,.035,.035,.035,.035,0]),.02,"rubber",{on:"c",up:.004}),n.line("side",[[.42,1],[.95,.95],[.98,.4],[1.31,.4],[1.33,1.03]],.007,"gap"),n.line("side",[[1.35,1.03],[1.35,.36],[2.05,.36],[2.13,.6],[2.25,.72],[2.27,1.03]],.007,"gap"),n.line("side",[[1.36,.955],[3.3,.955]],.018,"dark",{up:.003}),n.line("side",[[.24,.74],[3.38,.74]],.03,"dark",{up:.006}),Rt(n,1.12,.86,"dark",.12),Rt(n,1.42,.86,"dark",.12),dt(n,"front",[[.36,.665],[.6,.65],[.655,.69],[.645,.84],[.56,.855],[.37,.835]],{in:.04,r:.03,ich:"qaytar",linza:[[.485,.752,.058,"bulb",.8]]}),n.line("front",at([[.36,.665],[.6,.65],[.655,.69],[.645,.84],[.56,.855],[.37,.835]],.03),.012,"dark",{closed:!0}),n.paint("front",[[.6,.665],[.655,.69],[.645,.83],[.605,.845]],"amber"),n.paint("front",[[0,.7],[.33,.7],[.34,.72],[.34,.8],[0,.8]],"dark",{r:.012});for(let i of[.725,.75,.775])n.line("front",[[0,i],[.33,i]],.01,"plastic",{up:.008});n.line("front",[[0,.75],[.06,.75]],.035,"chrome",{up:.012}),n.line("front",[[0,.93],[.45,.93]],.012,"gap"),n.paint("front",[[0,.24],[.72,.24],[.72,.575],[0,.575]],"plastic",{min:0,s:[-.1,.3]}),n.line("front",[[0,.555],[.68,.555]],.05,"plastic",{up:.025}),$(n,"front",[[0,.33],[.4,.33],[.4,.41],[0,.41]],{in:.03,r:.01,yot:2,w:.008,tm:"plastic"}),n.paint("front",[[.46,.37],[.62,.37],[.62,.44],[.46,.44]],"amber",{r:.012}),n.line("front",at([[.46,.37],[.62,.37],[.62,.44],[.46,.44]],.012),.008,"dark",{closed:!0,up:.006});for(let i of[1,-1])t.set(...k.dark),t.beam([i*.08,1.055,.13],[i*.08-.34,1.12,.2],.012,.012);n.paint("rear",[[.565,.64],[.655,.64],[.655,.99],[.565,.99]],"redl",{r:.015}),n.line("rear",[[.61,.87],[.61,.97]],.06,"red"),n.line("rear",at([[.565,.64],[.655,.64],[.655,.99],[.565,.99]],.015),.01,"dark",{closed:!0,up:.006}),n.paint("rear",[[.572,.735],[.65,.735],[.65,.8],[.572,.8]],"amber"),n.paint("rear",[[.572,.65],[.65,.65],[.65,.715],[.572,.715]],"white"),n.line("rear",[[.54,1.8],[.555,.6],[0,.6]],.008,"gap"),n.paint("rear",[[0,.26],[.72,.26],[.72,.54],[0,.54]],"plastic",{min:0,s:[3.24,3.6]}),n.line("rear",[[0,.515],[.69,.515]],.05,"plastic",{up:.03}),n.line("rear",[[0,.92],[.16,.92]],.03,"dark",{up:.012}),B(t,"steel"),t.cylZ(.02,.4,12,.45,.3,3.29),B(t,"gap"),t.cylZ(.015,.404,10,.45,.3,3.292),Et(n,.82,.56,1.2,.16,{h:.2,d:.08,m:"dark",leg:"dark",past:null,e:.4,yb:1}),n.floor(.24,.8)},plate:[[.5,-.04],[.8,3.485]]};ct.kamaz={L:6.7,Lb:2.02,W:2.5,H:2.95,wz:[1.28,4.12,5.44],wx:[1.02,.955,.955],color:"#ea580c",drive:"truck",wheel:[{R:.5,w:.28,rim:.27},{R:.5,w:.58,rim:.27},{R:.5,w:.58,rim:.27}],rim:{kind:"cover",n:10,col:["#c9ced6",0,.5,.3,0],cap:"dark",brake:0},bot:[[0,.62],[.3,.6],[2.02,.74]],sh:[[0,1.62],[.05,1.68],[.3,1.7],[2.02,1.7]],top:[[0,1.62],[.05,1.69],[.3,1.71],[2.02,1.71]],w:[[0,1.1],[.3,1.15],[2.02,1.15]],vk:[0,.1,.34,.62,.8,.95,1],hard:[4],sec:[[0,[.03,.01,0,0,.006,.012,.03]],[2.02,[.03,.01,0,0,.006,.012,.03]]],nose:[[0,.05],[.3,0],[.8,0],[1,.03]],tail:[[0,0],[1,0]],front:[.35,.04,7],back:[.12,0,14],lk:8,ns:26,cab:{top:[[.03,1.66],[.06,1.74],[.13,2],[.24,2.4],[.32,2.56],[.46,2.66],[.9,2.71],[1.6,2.71],[1.88,2.67],[1.95,2.55],[1.98,2.1],[2,1.66]],peak:1.2,w:[[0,1.07],[.3,1.125],[2,1.125]],tum:.075,bf:.07,br:.02,crown:.06,r:.08,sq:4,curv:.03,ns:40},draw(n,t,e){n.shakl("side",[[.62,1.18],[1.5,1.18],[1.5,1.38],[.62,1.38]],-.012,.02,{r:.03}),n.arch(1.28,.52,.6,[.1,"plastic",.05],{flat:.8,in:.5}),Mt(n,{rul:.62,old:1.28,pol:1.05,peak:1.2,x:.56,oxir:1.88,rang:["#3a3d44",0,.85,0],torpedo:["#232428",0,.8,0]}),te(n,{r:.05,dlo:[[.4,1.76],[.56,2.36],[.66,2.44],[1.46,2.44],[1.5,2.38],[1.5,1.76]],old:[[0,1.8],[.98,1.8],[1,1.86],[.94,2.36],[.88,2.44],[0,2.47]],olds:1,ust:[[[.68,1.76],[.68,2.44],.035,"dark"]]}),n.line("front",at([[0,1.8],[.98,1.8],[1,1.86],[.94,2.36],[.88,2.44],[0,2.47]],[0,.05,.05,.05,.05,0]),.035,"rubber",{on:"c",up:.006}),n.line("front",[[0,1.81],[0,2.46]],.03,"rubber",{on:"c"}),n.line("side",[[.44,1.7],[.44,1.28],[.62,1.14],[.74,.98],[1.52,.98],[1.56,1.1],[1.56,1.7]],.01,"gap"),n.line("side",[[1.56,1.72],[1.56,2.5]],.01,"gap",{on:"c"}),Rt(n,1.34,1.54,"dark",.16),n.line("side",[[.1,1.42],[1.98,1.42]],.012,"gap"),n.paint("front",[[0,1.02],[.62,1.02],[.62,1.4],[0,1.4]],"dark",{r:.03,in:.04});for(let o=0;o<5;o+=1)n.line("front",[[0,1.07+o*.07],[.6,1.07+o*.07]],.035,"plastic",{up:.02});n.text("front","KAMA\u0417",0,1.53,.105,"chrome",{gap:3.4,wide:1.25}),n.line("front",[[0,1.655],[1,1.655]],.02,"gap"),t.set("#1b1d22",0,.6,.2),t.box(2.42,.36,.22,0,.5,.02,{tx:.99}),t.set(...k.satin),t.box(2.3,.025,.02,0,.84,-.095),ht(t,()=>{t.set(...k.dark),t.box(.36,.22,.02,.86,.58,-.095),t.set(...k.chrome),t.cylZ(.094,.026,30,.8,.69,-.1),t.cylZ(.068,.026,26,.97,.69,-.1),t.set(...k.qaytar),t.cylZ(.085,.03,28,.8,.69,-.1),t.cylZ(.06,.03,24,.97,.69,-.1),t.set(...k.bulb),t.cylZ(.042,.036,18,.8,.69,-.1),t.cylZ(.026,.036,16,.97,.69,-.1),t.set(...k.amber),t.box(.05,.16,.04,1.186,.6,-.078),t.set(...k.dark),t.box(.32,.1,.46,1,.4,.35),t.box(.26,.04,.26,1.02,.72,.52)}),ht(t,()=>{t.set(...k.dark),t.tube([[1.12,2.45,.3],[1.36,2.42,.16],[1.4,2.3,.14],[1.4,1.85,.14],[1.13,1.78,.24]],.014,6),t.box(.2,.42,.07,1.36,1.92,.12),t.set(...k.koz),t.box(.17,.38,.01,1.36,1.94,.16)});for(let o of[1,-1])t.set(...k.dark),t.beam([o*.12,1.74,.035],[o*.12-.52,1.84,.06],.015,.015);t.set(...k.amber);for(let o of[-.18,0,.18])t.box(.1,.035,.05,o,2.73,.45);t.set("#17191e",0,.7,.3),ht(t,()=>{t.box(.08,.24,4.7,.42,.66,4.3),t.set(...k.steel),t.cylZ(.3,1,24,.88,.82,2.9),t.set(...k.dark);for(let o of[2.58,3.2])t.cylZ(.306,.05,24,.88,.82,o)}),t.set(...k.gap),t.box(1.6,.24,.24,0,.38,4.12),t.box(1.6,.24,.24,0,.38,5.44),t.box(.9,.7,1.5,0,.62,1.3),t.set(...k.plastic),t.cylX(.05,2,10,0,.5,1.28),ht(t,()=>{t.set(...k.plastic),t.push(.96,.5,0),t.pop();for(let[o,a]of[[3.48,4.78],[4.8,6.06]])t.box(.62,.03,a-o,.95,1.06,(o+a)/2);t.box(.62,.3,.03,.95,.78,3.49),t.box(.6,.52,.025,.95,.5,6.1)}),t.set(...k.body);let i=[[2.2,1.42],[2.46,1.14],[6.52,1.14],[6.68,1.42],[6.52,2.42],[2.1,2.42]],s=1.2,r=1.05;ht(t,()=>{let o=(a,l)=>[l,i[a][1],i[a][0]];t.set(...k.body),t.quad(o(5,s),o(4,s),o(3,s),o(0,s)),t.quad(o(0,s),o(3,s),o(2,r),o(1,r)),t.set("#8f3507",0,.8,.1),t.quad([s-.05,2.42,2.14],[s-.05,1.3,2.3],[s-.05,1.3,6.5],[s-.05,2.42,6.48]),t.set(...k.body);for(let a of[2.72,3.36,4,4.64,5.28,5.92])t.box(.07,1.02,.09,s+.02,1.38,a),t.beam([s+.02,1.4,a],[r,1.12,a],.09,.06);t.box(.1,.11,4.44,s+.02,2.36,4.31),t.box(.08,.1,4.4,s+.015,1.36,4.42),t.set(...k.redl),t.box(.02,.05,.1,s+.065,1.38,3.05),t.set(...k.amber),t.box(.02,.05,.1,s+.065,1.38,4.4)}),t.set(...k.body),t.quad([-s,2.42,2.1],[s,2.42,2.1],[s,1.42,2.2],[-s,1.42,2.2]),t.quad([-s,1.42,2.2],[s,1.42,2.2],[r,1.14,2.46],[-r,1.14,2.46]),t.quad([r,1.14,2.46],[r,1.14,6.52],[-r,1.14,6.52],[-r,1.14,2.46]),t.quad([s,2.42,6.52],[-s,2.42,6.52],[-s,1.42,6.68],[s,1.42,6.68]),t.quad([s,1.42,6.68],[-s,1.42,6.68],[-r,1.14,6.52],[r,1.14,6.52]);for(let o of[-.8,-.27,.27,.8])t.box(.07,.98,.06,o,1.42,6.66,{sz:-.15});t.box(2.4,.1,.08,0,2.35,6.54),t.box(2.44,.07,1.3,0,2.86,1.62,{sz:-.02}),t.beam([0,2.88,2.18],[0,2.4,2.08],2.36,.06);for(let o of[-.7,0,.7])t.box(.05,.05,1.2,o,2.92,1.6);t.set("#7c2d0a",0,.85,.1),t.quad([-1.1,1.35,2.4],[-1.1,1.35,6.4],[1.1,1.35,6.4],[1.1,1.35,2.4]),t.quad([-1.1,2.4,6.46],[1.1,2.4,6.46],[1.1,1.35,6.5],[-1.1,1.35,6.5]),B(t,"rubber"),t.cylZ(.49,.27,36,.3,1.42,2.02),B(t,["#c9ced6",0,.5,.3,0]),t.cylZ(.28,.275,28,.3,1.42,2.02),B(t,"dark"),t.cylZ(.1,.28,18,.3,1.42,2.02);for(let o=0;o<6;o+=1)B(t,"dark"),t.box(.018,.06,.6,-1+o*.02,.5,2.05);ht(t,()=>{t.set(...k.dark),t.box(.46,.17,.06,.86,.74,6.62),t.set(...k.red),t.box(.13,.1,.02,.98,.775,6.655),t.set(...k.amber),t.box(.11,.1,.02,.84,.775,6.655),t.set(...k.white),t.box(.09,.1,.02,.72,.775,6.655)}),t.set(...k.dark),t.box(2.2,.1,.08,0,.52,6.6)},plate:[[.62,-.09],[.94,6.64]]};ct.bus={L:10.5,W:2.5,H:3.06,wz:[2.4,7.6],color:"#facc15",drive:"truck",wheel:[{R:.48,w:.28,rim:.285},{R:.48,w:.32,rim:.285}],rim:{kind:"cover",n:10,col:["#c9ced6",0,.4,.6,0],cap:"dark",brake:0},bot:[[0,.3],[.3,.27],[10.2,.28],[10.5,.36]],sh:[[0,1.05],[10.5,1.05]],top:[[0,1.05],[10.5,1.05]],w:[[0,1.2],[.5,1.245],[10,1.245],[10.5,1.21]],vk:[0,.1,.34,.62,.8,.95,1],sec:[[0,[.03,.008,0,0,0,0,.002]],[10.5,[.03,.008,0,0,0,0,.002]]],nose:[[0,.05],[.2,.01],[.6,0],[1,.02]],tail:[[0,.05],[.2,.01],[1,0]],front:[.55,.1,5.5],back:[.35,.04,9],lk:8,ns:60,cab:{top:[[.075,1],[.08,1.2],[.095,1.9],[.14,2.55],[.22,2.83],[.4,2.97],[.8,3.04],[2,3.06],[9.6,3.06],[10.2,3.02],[10.38,2.9],[10.44,2.5],[10.47,1.6],[10.49,1]],peak:5,w:[[.02,1.18],[.5,1.24],[10,1.24],[10.49,1.19]],tum:.022,bf:.12,br:.05,crown:.1,r:.12,sq:4,curv:.012,ns:74},draw(n,t,e){n.tiniq&&(B(t,["#1e2a3a",0,.85,0]),t.box(.5,.12,.48,-.72,1.02,1.36),t.box(.48,.66,.12,-.72,1.08,1.62,{sz:.08,tx:.9}),B(t,"dark"),t.cyl(.06,.1,.4,12,-.72,.62,1.36)),n.arch(2.4,.48,.6,null,{flat:.5,in:.5}),n.arch(7.6,.48,.6,null,{flat:.5,in:.5}),Mt(n,{bosh:!0,rul:.98,old:1.52,pol:.62,x:.72,peak:2,oxir:10.2,rang:["#1e3a5f",0,.85,0],torpedo:["#26282d",0,.8,0],ich:["#3b3f47",0,.8,0]}),n.tiniq&&ht(t,()=>{for(let i of[3.35,4.1,6.05,6.75,7.45,8.15,9.55])B(t,["#1f4e8c",0,.85,0]),t.box(.86,.1,.42,.74,1.02,i-.2),t.box(.86,.62,.07,.74,1.06,i,{sz:.06});B(t,"amber");for(let i of[2.2,4.62,5.58,8.62])t.cyl(.018,.018,1.95,8,.42,.62,i);t.push(.42,2.42,5.6),t.box(.022,.022,8.4,0,0,0),t.pop()}),n.paint("side",[[.6,1.22],[.66,2.42],[10.12,2.42],[10.12,1.22]],"glass",{r:.1,on:"c",min:.02});for(let i of[1.75,3.3,4.6,5.6,6.9,8.3,9.3])n.line("side",[[i,1.22],[i,2.42]],.05,"dark",{on:"c"});for(let[i,s]of[[1.8,3.25],[4.65,5.55],[6.95,8.25],[8.35,9.25]])n.line("side",[[i,2.12],[s,2.12]],.02,"dark",{on:"c"});n.paint("front",[[0,1.1],[1.1,1.1],[1.15,1.2],[1.13,2.38],[1.05,2.48],[0,2.52]],"glass",{on:"c",r:.08,min:.02,s:[0,1.4]}),n.paint("front",[[0,2.55],[.92,2.52],[.88,2.8],[0,2.84]],"gloss",{on:"c",r:.04,min:.02,s:[0,1.4]}),n.text("front","51",-.56,2.67,.16,["#ffb52e",3.4,.3,0,0]),n.text("front","TOSHKENT",.22,2.67,.115,["#ffb52e",3.4,.3,0,0]),n.line("front",[[0,1.11],[0,2.5]],.018,"dark",{on:"c"});for(let[i,s]of[[.72,1.7],[4.62,5.58],[8.62,9.26]]){n.paint("side",[[i,.42],[s,.42],[s,1.09],[i,1.09]],"glass",{r:.03,on:"k",min:.02});let r=(i+s)/2;n.line("side",[[i,.4],[i,2.42]],.045,"dark",{up:.004}),n.line("side",[[s,.4],[s,2.42]],.045,"dark",{up:.004}),n.line("side",[[r,.4],[r,2.42]],.05,"dark",{up:.004})}n.line("side",[[.4,1.13],[10.2,1.13]],.02,"satin",{up:.004}),n.line("side",[[.2,.36],[1.7,.36]],.03,"gap"),n.paint("side",[[.1,.5],[10.4,.5],[10.4,.62],[.1,.62]],["#1f7a4d",0,.3,.1,0],{on:"k",of:["body"],min:.02});for(let i of[3.35,5.75,6.6,8.45,9.4])n.line("side",[[i,.3],[i,1.1]],.008,"gap");dt(n,"front",[[.66,.6],[1.1,.6],[1.19,.7],[1.19,.88],[.72,.88]],{in:.06,r:.05,s:[0,.8],linza:[[.8,.73,.062],[.965,.73,.062]],drl:[[[[.75,.855],[1.12,.855],[1.155,.72]],.016]]}),n.paint("front",[[0,.62],[.55,.62],[.58,.8],[0,.8]],"gloss",{r:.03}),n.text("front","MAN",0,.955,.1,"chrome",{gap:3}),n.line("front",[[0,.42],[1.1,.42]],.012,"gap"),n.paint("front",Qt(.95,.38,.045,16),"lens"),n.paint("rear",[[0,1.75],[.95,1.75],[.95,2.45],[0,2.45]],"glass",{on:"c",r:.06,min:.02}),n.paint("rear",[[0,.75],[.8,.75],[.8,1],[0,1]],"dark",{r:.03});for(let i=0;i<6;i+=1)n.line("rear",[[0,.78+i*.04],[.78,.78+i*.04]],.016,"plastic",{up:.01});for(let[i,s]of[[.7,"white"],[.84,"amber"],[.98,"redl"]])n.paint("rear",Qt(1.05,i,.056,20),s);n.line("rear",[[1.02,.98],[1.08,.98]],.05,"red"),n.paint("rear",[[1,2.5],[1.1,2.5],[1.1,2.7],[1,2.7]],"redl",{r:.02,on:"c"}),n.line("rear",[[0,1.6],[1,1.6],[1,.6]],.01,"gap"),n.text("rear","51",0,2.62,.16,["#ffb52e",3.2,.3,0,0]),t.set(...k.white),t.box(1.7,.22,2.2,0,3.02,3.4,{tx:.92,tz:.94}),t.box(1.6,.2,1.6,0,3.02,7.8,{tx:.92,tz:.94}),ht(t,()=>{t.set(...k.dark),t.tube([[1,2.62,.3],[1.12,2.62,-.12],[1.2,2.5,-.22],[1.2,2.35,-.22]],.02,6),t.box(.2,.4,.1,1.2,1.96,-.22),t.set(...k.koz),t.box(.17,.36,.01,1.2,1.98,-.165)});for(let i of[-.45,.35])t.set(...k.dark),t.beam([i,1.12,-.02],[i+.42,1.75,.03],.015,.015);n.floor(.26,.8)},plate:[[.5,-.02],[.62,10.5]]};ct.cyber={L:5.683,W:2.03,H:1.791,wz:[.9,4.536],wx:[.855,.855],color:"#9ca3af",mats:{body:["#ffffff",0,.3,.82,1]},wheel:[{R:.442,w:.285,rim:.27},{R:.442,w:.285,rim:.27}],rim:{kind:"disc",n:7,col:["#2c2f35",0,.42,.55,0],side:["#8a8f98",0,.35,.8,0],cal:"#101114",cap:"gloss"},draw(n,t,e){let i=[.985,1,.46],s=[.985,1.215,5.52],r=[.6,1.772,2.38],o=[.86,.985,.1],a=[.7,1.3,5.6],l=[0,1.791,2.36],c=[0,1.02,0],h=[0,1.315,5.62];n.panel([c,o,i],"body","c"),n.panel([c,i,r,l],"body","c"),n.panel([l,r,a,h],"body","c"),n.panel([i,s,r],"body","c"),n.panel([r,s,a],"body","c");let d=[.955,.6,.5],u=[.955,.66,5.5];n.panel([i,d,u,s]),n.panel([o,[.84,.6,.14],d,i]),n.panel([c,[0,.6,.05],[.84,.6,.14],o]),n.panel([h,a,s,[0,1.215,5.6]],"body","k"),n.panel([[0,1.215,5.6],s,u,[0,.66,5.62]]);let f="plastic";n.panel([[0,.6,.04],[0,.34,.1],[.8,.34,.2],[.86,.6,.12]],f),n.panel([[.86,.6,.12],[.8,.34,.2],[.94,.36,.5],[.965,.6,.5]],f),n.panel([[.965,.6,.5],[.94,.36,.5],[.94,.4,5.45],[.965,.66,5.5]],f),n.panel([[.965,.66,5.5],[.94,.4,5.45],[0,.4,5.56],[0,.66,5.65]],f);let p=m=>{let g=[[-.62,-.1],[-.56,.16],[-.34,.5],[.3,.52],[.56,.24],[.64,-.1]],x=y=>g.map(([_,b])=>[m+_*y,.442+b*y]);n.paint("side",[...x(1.17),[m+.74,0],[m-.72,0]],"plastic",{on:"k",min:.02});let v=x(1);n.paint("side",[...v,[m+.64,0],[m-.62,0]],null,{on:"k",min:.02});for(let y=0;y<v.length-1;y+=1){let[_,b]=[v[y],v[y+1]],w=[0,_[1]>.7&&b[1]>.7?-1:0,_[1]>.7&&b[1]>.7?0:y<2?1:-1];n.t.push(...[[[.99,_[1],_[0]],[.99,b[1],b[0]],[.42,b[1],b[0]]],[[.99,_[1],_[0]],[.42,b[1],b[0]],[.42,_[1],_[0]]]].map(T=>({p:T,n:[w,w,w],m:"gap",k:"w"})),{p:[[.42,.44,m],[.42,_[1],_[0]],[.42,b[1],b[0]]],n:[[1,0,0],[1,0,0],[1,0,0]],m:"gap",k:"w"})}n.line("side",x(1.085),.1,"plastic",{on:"k",up:.035,step:.06})};p(.9),p(4.536),n.paint("top",[[0,1.22],[.8,1.36],[.585,2.34],[0,2.335]],"glass",{on:"c",min:.02}),n.paint("top",[[0,2.4],[.575,2.415],[.61,3.55],[0,3.55]],"glass",{on:"c",min:.02}),n.paint("side",[[1.42,1.115],[2.38,1.7],[2.5,1.692],[3.9,1.445],[3.86,1.205]],"glass",{on:"c",min:.02}),n.line("side",[[2.56,1.13],[2.6,1.7]],.045,"gloss",{on:"c"}),n.line("side",[[3.5,1.17],[3.52,1.53]],.03,"gloss",{on:"c"}),n.line("side",[[1.4,1.095],[2.37,1.715],[3.92,1.455]],.03,"gloss",{on:"c"}),n.line("side",[[1.63,1.04],[1.58,.66]],.008,"gap"),n.line("side",[[2.57,1.08],[2.57,.66]],.008,"gap"),n.line("side",[[3.74,1.13],[3.8,.95],[3.72,.66]],.008,"gap"),n.line("top",[[0,.24],[.8,.52]],.008,"gap");for(let m=0;m<9;m+=1)n.line("top",[[0,3.72+m*.2],[.6+m*.008,3.72+m*.2]],.035,"dark",{on:"c"});if(n.line("top",[[.625,3.62],[.685,5.55]],.03,"plastic",{on:"c"}),n.line("front",[[0,.985],[.84,.955]],.022,"drl",{up:.004}),n.paint("front",[[0,.76],[.8,.76],[.8,.9],[0,.9]],"gloss"),n.paint("front",[[.5,.5],[.78,.5],[.78,.56],[.5,.56]],"led",{r:.008}),n.line("rear",[[0,1.185],[.95,1.18]],.032,"red",{up:.006}),n.line("rear",[[0,1.185],[.95,1.18]],.055,"gloss",{off:.001}),n.paint("rear",[[0,.44],[.5,.44],[.5,.56],[0,.56]],"gap"),n.line("rear",[[.93,1.15],[.91,.7],[0,.7]],.008,"gap"),ht(t,()=>{t.set(...k.plastic),t.beam([.93,1.1,1.62],[1.1,1.14,1.6],.03,.05),t.box(.22,.14,.1,1.13,1.09,1.6,{tx:.9}),t.set(...k.koz),t.box(.19,.115,.01,1.13,1.1,1.655)}),n.line("top",[[0,1.3],[.7,1.43]],.022,"dark",{on:"c",up:.012}),n.paint("rear",[[.55,.72],[.8,.72],[.8,.77],[.55,.77]],"gap",{r:.01}),n.tiniq){let m=["#e7e5e0",0,.6,0];B(t,"ich"),t.box(1.6,.04,2.4,0,.66,2.75),t.box(1.6,.55,.04,0,.66,3.92),B(t,"charm"),t.box(1.62,.1,.42,0,1.02,1.78,{sz:.02}),B(t,"gloss"),t.box(.44,.25,.02,0,1.06,2.02,{sz:-.02}),t.push(-.42,1.1,2.16,-.42),t.ring(.17,.016,4,6),t.box(.28,.05,.02,0,-.03,0),t.pop();for(let[g,x]of[[2.78,.6],[3.62,.5]])for(let v of[-.42,.42])B(t,m),t.box(.52,.14,.5,v,.86,g-.24),t.box(.5,x,.13,v,.92,g,{tx:.86,tz:.7,sz:.14}),t.box(.26,.15,.08,v,.92+x+.01,g+.13,{tx:.84})}t.set(...k.gap),t.box(1.5,.05,4.9,0,.36,2.8),t.box(1.55,.5,2.4,0,.4,2.75),n.at={w:()=>.98}},plate:[[.47,.1],[.9,5.62]]};ct.lambo={qanot:!0,L:4.78,W:2.03,H:1.136,wz:[1.06,3.76],color:"#84cc16",wheel:[{R:.334,w:.255,rim:.262},{R:.356,w:.355,rim:.274}],rim:{kind:"Y",n:5,wa:.26,wb:.15,fork:.35,out:.62,col:"gloss",cal:"#eab308",deep:.05},bot:[[0,.13],[.5,.12],[3.2,.13],[4.2,.18],[4.78,.3]],sh:[[0,.455],[.12,.535],[.45,.705],[.85,.795],[1.06,.808],[1.5,.8],[2.2,.82],[3,.885],[3.76,.925],[4.4,.9],[4.78,.87]],top:[[0,.455],[.12,.505],[.5,.61],[1,.725],[1.5,.815],[2.2,.875],[3.4,.945],[4.3,.925],[4.78,.87]],w:[[0,.93],[.4,.985],[1.06,1],[1.7,.95],[2.4,.94],[3,.985],[3.76,1.012],[4.3,.985],[4.78,.92]],hard:[3,4],sec:[[0,[.08,.02,0,.01,.06,.14,.24]],[1.06,[.05,.02,0,0,.04,.1,.2]],[2.2,[.1,.05,.01,0,.05,.08,.12]],[3.2,[.08,.03,0,0,.05,.09,.17]],[3.76,[.05,.02,0,0,.05,.11,.22]],[4.78,[.12,.05,.01,0,.05,.11,.22]]],nose:[[0,.05],[.15,0],[.5,.035],[.8,.085],[1,.14]],tail:[[0,.26],[.25,.12],[.55,.04],[.8,0],[1,.02]],front:[.8,.235,3.8],back:[.6,.12,4.5],lk:2.4,cab:{top:[[1.22,.755],[1.5,.885],[1.9,1.025],[2.2,1.1],[2.45,1.13],[2.65,1.136],[3,1.115],[3.5,1.035],[4,.96],[4.3,.92]],peak:2.62,w:[[1.1,.78],[2,.82],[2.7,.775],[3.4,.66],[4.3,.5]],tum:[[1.1,.56],[2.6,.54],[4.3,.8]],bf:.24,br:.2,crown:.03,r:.06,curv:.05},draw(n,t,e){n.bort(1.06,.334,.372,.012,.09,{flat:.5}),n.bort(3.76,.356,.392,.016,.12,{flat:.5}),n.qirra("side",[[1.4,.46],[2,.43],[2.5,.5],[2.86,.66],[3.06,.86]],[[0,0],[.2,.018],[.65,.032],[1,0]],.2,.1),n.qirra("side",[[1.46,.27],[2.1,.235],[2.7,.26]],.018,.07,.06),n.qirra("side",[[1.3,.715],[2,.745],[2.8,.8],[3.4,.86],[4.5,.872]],.01,.05,.12),n.qirra("top",[[.43,.3],[.48,.55],[.56,.9],[.66,1.35]],.024,.12,.045,{uch:.35,uch2:.2}),n.qirra("top",[[.12,.36],[.17,.7],[.27,1.2]],.01,.07,.06,{uch:.35,uch2:.3}),n.qirra("rear",[[0,.555],[.5,.59],[.95,.655]],.016,.03,.06,{uch:0,uch2:.1}),n.arch(1.06,.334,.372,null,{flat:.5}),n.arch(3.76,.356,.392,null,{flat:.5}),Mt(n,{rul:2.02,old:2.52,rang:["#17181b",0,.7,0],tikuv:["#cbd5e1",0,.5,0]}),ut(n,"side",[[1.5,.835],[1.95,1.005],[2.3,1.062],[2.62,1.058],[2.98,.952],[2.86,.872]],{r:.015,h:.01}),ut(n,"front",[[0,.635],[.7,.635],[.735,.67],[.5,1.035],[.44,1.055],[0,1.075]],{r:.02,h:.028}),n.line("side",at([[1.5,.835],[1.95,1.005],[2.3,1.062],[2.62,1.058],[2.98,.952],[2.86,.872]],.015),.014,"gloss",{on:"c",closed:!0,up:.005}),n.paint("top",[[0,2.88],[.4,2.92],[.5,3.2],[.4,4.18],[0,4.22]],"gloss",{on:"c",min:.02});for(let i=0;i<6;i+=1)n.line("top",[[0,3.02+i*.2],[.24,3.06+i*.2],[.41,3.17+i*.185]],.105,"body",{on:"c",up:.028});n.line("side",[[1.62,.835],[1.5,.6],[1.55,.3],[1.66,.21],[2.62,.21],[2.72,.45],[2.92,.86]],.007,"gap"),$(n,"side",[[2.74,.3],[3.1,.42],[3.32,.7],[3.14,.855],[2.99,.85],[2.82,.54]],{in:.13,katak:.05,devor:"body"}),n.line("side",[[2.7,.29],[2.81,.53],[2.985,.87]],.018,"gloss",{up:.01}),n.line("side",[[1.42,.16],[3.36,.16]],.06,"carbon",{up:.035}),n.line("top",[[0,.16],[.4,.22],[.66,.42],[.74,.8],[.7,1.2]],.006,"gap",{on:"k",smooth:5}),dt(n,"front",[[.485,.56],[.78,.592],[.95,.65],[.965,.735],[.895,.765],[.7,.682]],{in:.05,r:.008,s:[0,1],linza:[[.7,.628,.022],[.845,.682,.026]],drl:[[[[.6,.594],[.775,.622],[.905,.728]],.011],[[[.775,.622],[.935,.662]],.011]]}),$(n,"front",[[.37,.165],[.84,.18],[.955,.31],[.945,.44],[.66,.425],[.45,.345]],{in:.08,r:.012,katak:.045}),n.line("front",[[.612,.222],[.7,.412]],.055,"body",{up:.05}),$(n,"front",[[0,.195],[.27,.195],[.35,.3],[0,.33]],{in:.05,yot:2,w:.012}),n.paint("front",[[0,.36],[.47,.352],[.38,.16],[0,.16]],"gloss",{in:.025,min:.015}),n.paint("top",[[.13,.215],[.36,.245],[.36,.3],[.13,.27]],"gap",{on:"k",in:.02,r:.008}),n.line("front",[[0,.135],[.6,.14],[.94,.185]],.035,"carbon",{up:.055}),kt(n,"top",0,.11,.034,"gold","dark"),$(n,"rear",[[0,.555],[.55,.6],[.93,.665],[.94,.825],[.8,.848],[0,.848]],{in:.06,katak:.055,km:"gloss"}),n.q>=.3&&n.paint("rear",[[.44,.64],[.93,.69],[.935,.815],[.44,.815]],"uya",{min:.02,of:["mesh"],r:.01});for(let i of[.51,.66,.81])n.line("rear",[[i-.05,.795],[i+.02,.738],[i+.02,.672]],.018,"red",{up:.045}),n.line("rear",[[i+.02,.738],[i+.1,.768]],.018,"red",{up:.045});n.paint("rear",[[0,.17],[.7,.19],[.9,.34],[.86,.47],[.5,.53],[0,.53]],"carbon",{in:.09,min:.02,wall:"carbon"}),Jt(t,[.14,.32,.5,.68],4.62,.17,.48,.42,"carbon"),jt(t,[[.085,.645]],4.79,.06,"steel",.22),n.line("rear",[[0,.872],[.5,.872],[.82,.862]],.02,"carbon",{up:.02}),Be(t,.86,4.4,1.1,.3,{bow:.1,tilt:-.1,m:"gloss",end:.12,leg:[[.4,.9,4.44]]}),Et(n,1.03,1.7,.985,.21,{h:.105,d:.15,e:.42,o:[.9,.9,1.8]}),n.floor(.13)},plate:[[.33,-0],[.6,4.8]]};ct.revuelto={...ct.lambo,qanot:!1,L:4.947,W:2.033,H:1.16,wz:[1.13,3.909],color:"#f97316",wheel:[{R:.347,w:.265,rim:.262},{R:.372,w:.355,rim:.28}],rim:{kind:"V",n:5,wa:.26,wb:.15,out:.56,col:"gloss",cal:"#c4161c",deep:.05},bot:[[0,.14],[.5,.12],[3.3,.13],[4.3,.18],[4.947,.34]],sh:[[0,.44],[.12,.51],[.5,.665],[1.13,.785],[1.6,.785],[2.3,.82],[3.1,.895],[3.9,.955],[4.5,.945],[4.947,.92]],top:[[0,.44],[.12,.475],[.5,.56],[1,.655],[1.6,.76],[2.3,.86],[3.5,.965],[4.4,.965],[4.947,.92]],w:[[0,.9],[.5,.975],[1.13,.992],[1.8,.94],[2.5,.935],[3.1,.985],[3.909,1.014],[4.45,.99],[4.947,.92]],sec:[[0,[.08,.02,0,.01,.06,.14,.24]],[1.13,[.05,.02,0,0,.04,.1,.2]],[2.3,[.1,.05,.01,0,.05,.08,.12]],[3.3,[.08,.03,0,0,.05,.09,.17]],[3.909,[.05,.02,0,0,.05,.11,.22]],[4.947,[.12,.05,.01,0,.04,.1,.2]]],cab:{top:[[1.18,.67],[1.55,.85],[1.95,1.01],[2.28,1.11],[2.55,1.153],[2.75,1.16],[3.1,1.14],[3.6,1.065],[4.1,.995],[4.4,.955]],peak:2.72,w:[[1.18,.74],[2.1,.81],[2.8,.785],[3.5,.67],[4.4,.5]],tum:[[1.18,.56],[2.7,.54],[4.4,.8]],bf:.36,br:.2,crown:.03,r:.06,curv:.05},draw(n,t,e){n.bort(1.13,.347,.386,.012,.09,{flat:.5}),n.bort(3.909,.372,.41,.018,.13,{flat:.5}),n.qirra("top",[[.31,.34],[.36,.6],[.44,1],[.56,1.5]],.022,.11,.05,{uch:.35,uch2:0}),n.qirra("side",[[1.52,.44],[2.1,.39],[2.7,.44],[3,.56]],[[0,0],[.2,.022],[.72,.025],[1,0]],.2,.09),n.qirra("side",[[1.4,.74],[2.1,.765],[2.9,.82],[3.6,.885],[4.6,.92]],.012,.05,.12),n.qirra("rear",[[0,.575],[.5,.6],[.95,.69]],.016,.02,.06,{uch:0,uch2:.1}),n.arch(1.13,.347,.386,null,{flat:.5,in:.21}),n.arch(3.909,.372,.41,null,{flat:.5}),Mt(n,{rul:2.12,old:2.62,rang:["#17181b",0,.7,0],tikuv:["#f97316",0,.5,0]});let i=[[1.58,.845],[2.02,1.02],[2.38,1.08],[2.72,1.076],[3.16,.962],[3,.882]];ut(n,"side",i,{r:.018,h:.01}),n.line("side",at(i,.018),.015,"gloss",{on:"c",closed:!0,up:.005}),ut(n,"front",[[0,.64],[.7,.64],[.735,.67],[.51,1.055],[.44,1.075],[0,1.095]],{r:.02,h:.028}),n.paint("top",[[0,2.62],[.28,2.66],[.4,3.05],[.47,3.3],[.4,4.3],[0,4.34]],"gloss",{on:"c",min:.02}),$(n,"top",[[.05,3.25],[.36,3.35],[.3,4.05],[.05,4.1]],{on:"c",in:.06,katak:.06});for(let s=0;s<4;s+=1)n.line("top",[[0,3.3+s*.22],[.32,3.42+s*.2]],.035,"steel",{on:"c",up:.02});n.line("side",[[1.7,.85],[1.58,.6],[1.63,.3],[1.74,.21],[2.72,.21],[2.8,.45],[2.98,.87]],.007,"gap"),$(n,"side",[[2.82,.25],[3.16,.34],[3.44,.6],[3.38,.8],[3.12,.872],[2.98,.7],[3.07,.56],[2.88,.42]],{in:.13,katak:.05,devor:"body"}),n.line("side",[[2.74,.23],[2.88,.45],[3.02,.6],[2.94,.74],[3.08,.892]],.032,"gloss",{up:.018}),n.line("side",[[1.5,.16],[3.48,.16]],.06,"carbon",{up:.035}),n.line("top",[[0,.2],[.36,.25],[.62,.46],[.7,.85],[.69,1.3]],.006,"gap",{on:"k",smooth:5}),n.paint("front",[[.46,.488],[.94,.56],[.975,.72],[.85,.728],[.66,.632],[.48,.585]],"gloss",{min:.02,s:[0,1],in:.014}),n.line("front",[[.5,.528],[.76,.586],[.955,.705]],.024,"drl",{up:.016}),n.line("front",[[.76,.586],[.945,.56]],.024,"drl",{up:.016}),dt(n,"front",[[.56,.585],[.72,.612],[.84,.69],[.82,.712],[.66,.632]],{in:.035,s:[0,1],linza:[[.665,.612,.013],[.735,.64,.013],[.8,.68,.013]]}),$(n,"front",[[.36,.165],[.82,.185],[.95,.34],[.92,.455],[.62,.425],[.44,.335]],{in:.07,r:.012,katak:.045}),n.line("front",[[.6,.235],[.7,.31],[.68,.42]],.05,"body",{up:.048}),$(n,"front",[[0,.195],[.24,.195],[.33,.3],[0,.33]],{in:.05,yot:2,w:.012}),n.line("front",[[0,.14],[.6,.145],[.94,.185]],.035,"carbon",{up:.055}),kt(n,"top",0,.11,.034,"gold","dark"),$(n,"rear",[[0,.6],[.55,.62],[.94,.7],[.94,.865],[.78,.9],[0,.9]],{in:.06,katak:.055,km:"gloss"}),n.q>=.3&&n.paint("rear",[[.46,.655],[.93,.72],[.935,.855],[.46,.855]],"uya",{min:.02,of:["mesh"],r:.01});for(let s of[.815,.735])n.line("rear",[[.5,s+.015],[.68,s-.005],[.92,s+.03]],.016,"red",{up:.045});n.line("rear",[[.68,.81],[.6,.665]],.016,"red",{up:.045}),jt(t,[[.18,.755]],4.955,.15,"satin",.2,{burchak:6}),jt(t,[[.18,.755]],4.95,.072,"steel",.2),n.paint("rear",[[0,.18],[.7,.2],[.92,.36],[.86,.55],[0,.55]],"carbon",{in:.09,min:.02,wall:"carbon"}),Jt(t,[.12,.3,.48,.66],4.8,.18,.52,.44,"carbon");for(let[s,r]of[[.42,3.35]])n.qirra("top",[[s,r],[s+.1,r+.5],[s+.12,r+1]],.012,.05,.05);n.line("rear",[[0,.945],[.4,.95],[.76,.925]],.026,"carbon",{up:.035}),Et(n,1.04,1.79,1.005,.21,{h:.105,d:.15,e:.42,o:[.9,.92,1.88]}),n.floor(.13)},plate:[[.33,0],[.44,4.92]]};ct.bugatti={L:4.544,W:2.038,H:1.212,wz:[.94,3.651],color:"#2563eb",wheel:[{R:.344,w:.285,rim:.262},{R:.357,w:.355,rim:.27}],rim:{kind:"Y",n:9,wa:.17,wb:.11,fork:.48,out:.5,col:"satin",side:"gloss",cal:"#2563eb",deep:.05},bot:[[0,.15],[.5,.13],[3.2,.14],[4.1,.19],[4.544,.3]],sh:[[0,.53],[.1,.61],[.4,.745],[.94,.865],[1.4,.87],[2.2,.9],[3,.96],[3.65,.985],[4.2,.94],[4.544,.88]],top:[[0,.53],[.1,.6],[.4,.7],[.9,.8],[1.4,.87],[2.2,.95],[3.4,1],[4.2,.95],[4.544,.88]],w:[[0,.91],[.45,.99],[.94,1.004],[1.6,.955],[2.3,.945],[3,.985],[3.651,1.016],[4.2,.98],[4.544,.9]],sec:[[0,[.06,.02,0,.01,.05,.11,.19]],[.94,[.05,.02,0,0,.03,.08,.18]],[2,[.09,.05,.015,0,.03,.06,.1]],[3.651,[.05,.02,0,0,.035,.09,.2]],[4.544,[.12,.05,.01,0,.04,.09,.18]]],nose:[[0,.06],[.2,.01],[.45,0],[.75,.04],[1,.13]],tail:[[0,.28],[.3,.1],[.6,.02],[.85,0],[1,.05]],front:[.76,.245,3.3],back:[.7,.2,3.6],lk:2.4,cab:{top:[[1.05,.81],[1.35,.965],[1.7,1.1],[2.05,1.185],[2.35,1.21],[2.6,1.208],[3,1.165],[3.5,1.075],[4,.98],[4.25,.93]],peak:2.42,w:[[1.05,.76],[1.8,.815],[2.5,.8],[3.2,.7],[4.25,.52]],tum:[[1.05,.55],[2.4,.5],[4.25,.75]],bf:.42,br:.3,crown:.04,r:.09},draw(n,t,e){n.bort(.94,.344,.384,.012,.14),n.bort(3.651,.357,.398,.02,.2),n.qirra("top",[[.22,.16],[.36,.6],[.5,1],[.6,1.3]],.014,.14,.06,{uch:.1,uch2:0}),n.qirra("side",[[1.35,.82],[2,.845],[2.7,.89],[3.4,.93],[4.2,.9]],.008,.05,.14),n.qirra("side",[[1.35,.36],[1.9,.32],[2.5,.36]],.014,.12,.07),n.qirra("top",[[.006,.7],[.006,1.1]],.01,.001,.05,{uch:.3,uch2:0}),n.arch(.94,.344,.384),n.arch(3.651,.357,.398);let i=Oe([[2.02,1.2],[2.42,1.145],[2.72,.98],[2.84,.74],[2.78,.5],[2.56,.33],[2.1,.245],[1.42,.235]],8);n.paint("side",[...i,[1.42,0],[4.7,0],[4.7,1.4],[2.02,1.4]],["#0b0e15",0,.2,.3,0],{of:["body"],min:-1.1}),Mt(n,{rul:1.92,old:2.4,rang:["#6b3f22",0,.55,0],tikuv:["#2563eb",0,.5,0]});let s=[[1.5,.925],[1.78,1.035],[2.1,1.115],[2.36,1.105],[2.6,1.005],[2.7,.93]];ut(n,"side",s,{r:.025,h:.01}),n.line("side",at(s,.025),.015,"gloss",{on:"c",closed:!0,up:.005}),ut(n,"front",[[0,.785],[.72,.785],[.755,.82],[.56,1.085],[.46,1.13],[0,1.155]],{r:.03,h:.028}),n.line("side",i,.036,"chrome",{up:.014,jump:.3}),$(n,"side",[[2.72,.9],[2.82,.72],[2.78,.52],[2.96,.56],[3.12,.74],[3.04,.9]],{in:.12,katak:.05}),n.line("side",[[1.56,.905],[1.44,.66],[1.5,.36],[1.62,.27]],.007,"gap",{smooth:4}),n.line("side",[[1.32,.165],[3.24,.175]],.05,"carbon",{up:.03}),Rt(n,2.4,.8,"body",.16,{h:.009}),n.line("top",[[0,1],[0,4.2]],.03,"chrome",{on:"c",up:.012}),n.paint("top",[[.05,2.85],[.34,2.9],[.4,3.3],[.34,4.05],[.05,4.1]],"gloss",{on:"c",min:.02,in:.02});for(let o=0;o<6;o+=1)n.line("top",[[.08,3+o*.18],[.33,3.02+o*.18]],.055,"steel",{on:"c",up:.018});n.line("top",[[0,.22],[.4,.32],[.6,.7],[.66,1.15]],.006,"gap",{smooth:4,on:"k"});let r=[[0,.205],[.115,.205],[.16,.3],[.185,.42],[.17,.535],[.115,.605],[0,.632]];$(n,"front",r,{in:.07,katak:.04,km:"steel"}),n.line("front",Oe(r,4),.026,"chrome",{up:.024,butun:!0}),t.set("#c4161c",0,.3,.2),t.push(0,.575,-.012,0,0,0,1.6,1,1),t.cylZ(.026,.02,20,0,0,0),t.pop(),dt(n,"front",[[.395,.585],[.9,.66],[.96,.742],[.925,.772],[.415,.682]],{in:.045,r:.012,s:[0,.8]});for(let o=0;o<4;o+=1){let a=.455+o*.116,l=.612+o*.0172;n.paint("front",at([[a,l],[a+.092,l+.0136],[a+.092,l+.07],[a,l+.0564]],.008),"qaytar",{min:.02,of:["uya"]}),n.paint("front",at([[a+.014,l+.014],[a+.078,l+.0236],[a+.078,l+.058],[a+.014,l+.0484]],.006),"led",{min:.02,of:["qaytar"]})}$(n,"front",[[.24,.19],[.8,.21],[.93,.4],[.85,.515],[.34,.465],[.24,.34]],{in:.09,r:.03,katak:.045}),n.line("front",[[.3,.33],[.88,.385]],.016,"gloss",{up:.07}),n.line("front",[[0,.15],[.6,.155],[.9,.2]],.032,"carbon",{up:.055}),$(n,"rear",[[0,.5],[.55,.52],[.93,.62],[.94,.8],[.7,.848],[0,.862]],{in:.08,katak:.05,km:"gloss"}),n.line("rear",[[0,.78],[.55,.77],[.91,.738]],.018,"red",{up:.08}),n.line("rear",[[0,.752],[.55,.743],[.89,.714]],.014,"satin",{up:.076}),n.text("rear","BUGATTI",0,.625,.045,"satin",{gap:3,up:.07}),n.paint("rear",[[0,.185],[.66,.205],[.88,.36],[.82,.465],[0,.465]],"carbon",{in:.07,min:.02,wall:"carbon"}),Jt(t,[.32,.48,.64],4.4,.19,.42,.36,"carbon"),t.set(...k.chrome),t.box(.44,.13,.12,0,.29,4.44,{tx:.9}),t.set(...k.gap),t.box(.18,.09,.13,-.1,.31,4.443),t.box(.18,.09,.13,.1,.31,4.443),n.line("rear",[[0,.925],[.5,.925],[.78,.89]],.026,"gloss",{up:.028}),Et(n,1.04,1.62,1.015,.21,{h:.115,d:.13,e:.5}),n.floor(.14)},plate:[[.3,.02],[.62,4.5]]};ct.bolide={qanot:!0,L:4.756,W:1.998,H:.995,wz:[1.02,3.77],color:"#2563eb",wheel:[{R:.345,w:.3,rim:.235},{R:.357,w:.37,rim:.235}],rim:{kind:"twin",n:5,wa:.26,wb:.16,in:.24,out:.5,col:"gloss",cal:"#2563eb",deep:.06,lock:"red"},bot:[[0,.1],[.5,.08],[3.4,.09],[4.3,.16],[4.756,.34]],sh:[[0,.4],[.1,.47],[.5,.66],[1.02,.755],[1.5,.72],[2.2,.7],[3,.79],[3.77,.85],[4.4,.8],[4.756,.75]],top:[[0,.38],[.1,.41],[.5,.45],[1,.5],[1.5,.62],[2.2,.7],[3.4,.78],[4.3,.76],[4.756,.73]],w:[[0,.92],[.5,.98],[1.02,.99],[1.6,.9],[2.3,.87],[3,.955],[3.77,.995],[4.3,.965],[4.756,.9]],hard:[3],sec:[[0,[.06,.02,0,.01,.06,.12,.2]],[1.02,[.04,.01,0,0,.04,.09,.17]],[2.2,[.02,0,.05,.08,.1,.12,.15]],[3.77,[.04,.01,0,0,.04,.1,.2]],[4.756,[.16,.06,.01,0,.05,.11,.2]]],nose:[[0,0],[.2,.02],[.5,.06],[.8,.12],[1,.2]],tail:[[0,.34],[.3,.14],[.6,.03],[.85,0],[1,.03]],front:[.82,.23,3.5],back:[.6,.14,4],lk:1.15,cab:{top:[[1.15,.56],[1.5,.73],[1.85,.885],[2.15,.965],[2.4,.993],[2.6,.985],[3,.945],[3.6,.875],[4.2,.8],[4.4,.77]],peak:2.42,w:[[1.15,.58],[1.9,.665],[2.5,.64],[3.2,.5],[4.4,.34]],tum:[[1.15,.55],[2.4,.46],[4.4,.7]],bf:.55,br:.3,crown:.03,r:.07,belt:[[1.15,.52],[1.6,.64],[2.4,.7],[3.4,.8],[4.4,.77]]},draw(n,t,e){let i="carbon";n.bort(1.02,.345,.392,.01,.1),n.bort(3.77,.357,.402,.014,.14),n.qirra("top",[[.3,.34],[.38,.7],[.46,1.1]],.014,.1,.05,{uch:.4,uch2:.1}),n.qirra("side",[[1.4,.665],[2.1,.655],[2.9,.735],[3.6,.79]],.014,.04,.1),n.arch(1.02,.345,.392),n.arch(3.77,.357,.402),n.paint("side",[[1.3,0],[1.4,.36],[1.62,.62],[2.7,.66],[3.05,.46],[3.36,.36],[3.4,0]],i,{on:"k",of:["body"],min:.02}),n.where(o=>N(o[2]-4.12,1),i,{on:"k"}),n.where(o=>.3-o[1],i,{on:"k"}),Mt(n,{rul:1.9,old:2.38,x:.28,rang:["#1f2937",0,.7,0],tikuv:["#2563eb",0,.5,0]});let s=[[1.52,.715],[1.82,.845],[2.12,.912],[2.42,.902],[2.72,.795],[2.6,.73]];ut(n,"side",s,{r:.025,h:.01}),n.line("side",at(s,.025),.013,"gloss",{on:"c",closed:!0,up:.005}),ut(n,"front",[[0,.555],[.53,.555],[.565,.59],[.44,.875],[.36,.91],[0,.94]],{r:.03,h:.024}),n.paint("top",[[0,2.75],[.3,2.8],[.38,3.2],[.28,4.3],[0,4.3]],i,{on:"c",min:.02}),$(n,"side",[[2.74,.4],[3.04,.44],[3.16,.56],[3.02,.64],[2.8,.6]],{in:.12,r:.03,katak:.05}),n.line("side",[[1.62,.7],[1.56,.5],[1.64,.22],[2.58,.2],[2.7,.45],[2.72,.72]],.007,"gap"),t.set(...k.body),t.box(.3,.1,.4,0,.925,2.58,{tz:.55,sz:.08}),t.set(...k.gap),t.box(.26,.07,.02,0,.935,2.375),t.set(...k.body),t.beam([0,.93,2.75],[0,.84,4.3],.02,.15),$(n,"top",[[.16,.46],[.46,.42],[.5,.74],[.2,.84]],{on:"k",in:.06,r:.03,katak:.06});let r=[[0,.19],[.12,.19],[.195,.28],[.205,.36],[.155,.435],[0,.46]];$(n,"front",r,{in:.07,katak:.045,km:"steel",s:[0,.3]}),n.line("front",Oe(r,4),.022,"chrome",{up:.02,butun:!0}),$(n,"front",[[.26,.125],[.84,.145],[.93,.34],[.6,.41],[.32,.345]],{in:.11,katak:.05}),n.line("front",[[.34,.15],[.6,.27],[.88,.31]],.022,i,{up:.09}),dt(n,"front",[[.6,.49],[.9,.552],[.95,.675],[.78,.66],[.63,.585]],{in:.04,s:[0,.9]});for(let[o,a]of[[.69,.553],[.77,.583],[.85,.618]])n.line("front",[[o-.012,a-.028],[o+.02,a+.03]],.016,"led",{up:.015}),n.line("front",[[o+.024,a-.022],[o-.014,a+.026]],.016,"led",{up:.015});n.line("front",[[0,.095],[.6,.095],[.92,.125]],.032,i,{up:.11}),t.set(...k.carbon),ht(t,()=>{t.box(.02,.09,1.9,.9,.08,2.4)}),$(n,"rear",[[0,.36],[.86,.4],[.9,.68],[0,.7]],{in:.13,katak:.05,km:"gloss"}),ht(t,()=>{for(let[o,a]of[[.52,.74],[.52,.32]])t.set(...k.carbon),t.beam([.1,o,4.7],[.8,a,4.6],.1,.05),t.set(...k.red),t.beam([.12,o,4.755],[.8,a,4.655],.012,.02)}),jt(t,[[.075,.575],[.075,.455]],4.8,.058,"satin",.24),Jt(t,[.14,.3,.46,.62],4.56,.12,.34,.42,i),Be(t,.92,4.42,.955,.32,{bow:.02,tilt:-.14,end:.22,leg:[[.05,.72,4.4]]}),Et(n,.92,1.58,.885,.16,{h:.095,d:.13,m:i,e:.45,o:[.72,.8,1.7]}),n.floor(.09)},plate:[[.26,-.02],[.24,4.62]]};ct.ferrari={L:4.71,W:1.972,H:1.186,wz:[1.1,3.75],color:"#b91c1c",wheel:[{R:.343,w:.255,rim:.258},{R:.35,w:.315,rim:.258}],rim:{kind:"twin",n:5,wa:.22,wb:.13,in:.22,out:.54,col:"steel",side:"gloss",cal:"#eab308",deep:.05},bot:[[0,.15],[.5,.13],[3.3,.14],[4.2,.2],[4.71,.32]],sh:[[0,.46],[.12,.55],[.45,.7],[1.1,.85],[1.6,.84],[2.3,.855],[3.1,.925],[3.75,.955],[4.3,.92],[4.71,.87]],top:[[0,.46],[.12,.51],[.45,.6],[1,.7],[1.5,.78],[2.3,.88],[3.4,.96],[4.3,.93],[4.71,.87]],w:[[0,.9],[.45,.96],[1.1,.972],[1.8,.915],[2.4,.91],[3.1,.955],[3.75,.984],[4.3,.955],[4.71,.87]],sec:[[0,[.06,.02,0,.01,.06,.13,.22]],[1.1,[.05,.02,0,0,.03,.08,.18]],[2.2,[.09,.05,.02,0,.03,.055,.1]],[3.75,[.05,.02,0,0,.035,.09,.2]],[4.71,[.12,.05,.01,0,.03,.08,.17]]],nose:[[0,.03],[.2,0],[.5,.03],[.8,.09],[1,.17]],tail:[[0,.24],[.3,.09],[.6,.01],[.85,0],[1,.04]],front:[.8,.25,3.3],back:[.65,.17,3.8],lk:1.9,cab:{top:[[1.2,.74],[1.55,.92],[1.9,1.07],[2.2,1.155],[2.45,1.184],[2.65,1.18],[3,1.135],[3.5,1.035],[4,.95],[4.2,.92]],peak:2.5,w:[[1.2,.73],[1.9,.775],[2.6,.755],[3.3,.64],[4.2,.48]],tum:[[1.2,.52],[2.5,.5],[4.2,.8]],bf:.42,br:.24,crown:.04,r:.085},draw(n,t,e){n.bort(1.1,.343,.38,.012,.12),n.bort(3.75,.35,.388,.02,.18),n.qirra("top",[[.22,.1],[.34,.55],[.46,1],[.56,1.45]],.024,.13,.05,{uch:.05,uch2:0}),n.qirra("side",[[1.46,.4],[2,.36],[2.55,.44],[2.95,.6]],[[0,0],[.3,.022],[.72,.019],[1,0]],.16,.09),n.qirra("side",[[1.5,.79],[2.2,.81],[2.9,.855],[3.5,.885]],.012,.05,.14),n.qirra("front",[[0,.43],[.36,.44],[.62,.47],[.92,.56]],.018,.03,.07,{uch:0,uch2:.2}),n.qirra("rear",[[0,.545],[.5,.55],[.92,.59]],.016,.02,.06,{uch:0,uch2:.1}),n.arch(1.1,.343,.38),n.arch(3.75,.35,.388),n.where((s,r)=>N(r[1]-.6,s[2]-1.95),"gloss",{on:"c"}),Mt(n,{rul:2.02,old:2.5,rang:["#1b1b1f",0,.6,0],tikuv:["#eab308",0,.5,0]});let i=[[1.62,.885],[1.92,1.015],[2.2,1.088],[2.48,1.084],[2.8,.99],[2.98,.905],[2.4,.885]];ut(n,"side",i,{r:.025,h:.01}),n.line("side",at(i,.025),.015,"gloss",{on:"c",closed:!0,up:.005}),ut(n,"front",[[0,.72],[.7,.72],[.735,.755],[.53,1.05],[.44,1.095],[0,1.12]],{r:.03,h:.028}),ut(n,"top",[[0,2.82],[.34,2.87],[.42,3.25],[.34,3.9],[0,3.95]],{r:.04,h:.03});for(let s=0;s<3;s+=1)n.line("top",[[.1,4.02+s*.07],[.42-s*.03,3.98+s*.07]],.03,"gap",{step:.05});n.line("side",[[1.66,.885],[1.55,.62],[1.6,.32],[1.72,.24],[2.58,.24],[2.7,.45],[2.78,.7],[2.76,.9]],.007,"gap",{smooth:4}),$(n,"side",[[2.86,.42],[3.16,.49],[3.32,.69],[3.24,.82],[2.98,.8],[2.9,.62]],{in:.12,r:.03,katak:.05,devor:"body"}),n.line("side",[[1.46,.165],[3.34,.178]],.055,"carbon",{up:.035}),Rt(n,2.5,.755,"body",.16,{h:.009}),n.paint("side",[[1.435,.695],[1.5,.695],[1.5,.775],[1.468,.8],[1.435,.775]],["#eab308",0,.3,.1,0],{min:.02,r:.008}),n.line("top",[[0,.26],[.4,.4],[.6,.8],[.66,1.3]],.007,"gap",{smooth:4,on:"k"}),n.paint("front",[[.34,.482],[.62,.51],[.86,.592],[.955,.7],[.915,.735],[.76,.675],[.58,.608],[.36,.552]],"gloss",{min:.02,s:[0,1],in:.012,r:.01}),dt(n,"front",[[.56,.528],[.74,.568],[.89,.655],[.905,.715],[.76,.66],[.575,.592]],{in:.04,s:[0,1],devor:"gloss",linza:[[.655,.583,.02],[.735,.612,.02],[.812,.65,.019]],drl:[[[[.6,.59],[.76,.645],[.885,.706]],.011],[[[.6,.59],[.585,.545],[.7,.568]],.011]]}),$(n,"front",[[0,.185],[.52,.195],[.57,.32],[.42,.385],[0,.385]],{in:.09,r:.02,yot:2,w:.012}),$(n,"front",[[.63,.205],[.86,.235],[.925,.42],[.82,.445],[.69,.37]],{in:.09,r:.02,katak:.05}),n.line("front",[[0,.15],[.6,.155],[.92,.2]],.032,"carbon",{up:.075}),t.set("#eab308",0,.3,.2),t.box(.05,.065,.012,0,.435,.012,{tz:1}),n.paint("rear",[[0,.565],[.9,.6],[.91,.82],[.76,.853],[0,.853]],"gloss",{in:.045,min:.02,r:.02}),$(n,"rear",[[0,.59],[.37,.6],[.37,.8],[0,.8]],{in:.05,r:.02,katak:.05});for(let s of[.51,.74]){let r=o=>at([[s-o,.725-o*.74],[s+o,.725-o*.74],[s+o,.725+o*.74],[s-o,.725+o*.74]],o*.55);n.line("rear",r(.078),.022,"red",{closed:!0,up:.035}),n.paint("rear",r(.06),"redg",{min:.02,on:"k"}),n.line("rear",r(.04),.008,"redl",{closed:!0,up:.025})}jt(t,[[.165,.69]],4.745,.074,"satin",.2),n.paint("rear",[[0,.19],[.64,.21],[.84,.36],[.78,.505],[0,.505]],"carbon",{in:.08,min:.02,wall:"carbon"}),Jt(t,[.14,.32,.5,.66],4.58,.18,.46,.4,"carbon"),n.line("rear",[[0,.915],[.5,.915],[.78,.885]],.03,"gloss",{up:.035}),Et(n,1,1.74,1.005,.21,{h:.115,d:.13,e:.45,m:"gloss"}),n.floor(.14)},plate:[[.31,0],[.44,4.7]]};ct.mclaren={qanot:!0,L:4.588,W:1.946,H:1.188,wz:[1.06,3.73],color:"#f97316",wheel:[{R:.333,w:.245,rim:.248},{R:.35,w:.315,rim:.26}],rim:{kind:"spoke",n:10,wa:.22,wb:.13,tw:.18,col:"satin",side:"gloss",cal:"#eab308",deep:.05},bot:[[0,.13],[.5,.11],[3.2,.12],[4.1,.2],[4.588,.36]],sh:[[0,.44],[.12,.54],[.45,.71],[1.06,.845],[1.5,.8],[2.2,.8],[3,.9],[3.73,.945],[4.2,.9],[4.588,.82]],top:[[0,.44],[.12,.5],[.45,.575],[1,.67],[1.5,.75],[2.2,.85],[3.3,.93],[4.2,.9],[4.588,.82]],w:[[0,.88],[.45,.95],[1.06,.962],[1.7,.89],[2.3,.865],[3,.935],[3.73,.97],[4.2,.94],[4.588,.85]],sec:[[0,[.06,.02,0,.02,.08,.15,.24]],[1.06,[.05,.02,0,0,.03,.08,.18]],[2.1,[0,0,.05,.06,.03,.04,.1]],[3.73,[.05,.02,0,0,.035,.09,.2]],[4.588,[.16,.07,.02,0,.02,.07,.16]]],nose:[[0,.02],[.2,0],[.5,.05],[.8,.12],[1,.21]],tail:[[0,.34],[.3,.14],[.6,.03],[.85,0],[1,.05]],front:[.82,.285,3.1],back:[.75,.24,3],lk:1.7,cab:{top:[[1.1,.7],[1.45,.89],[1.8,1.05],[2.1,1.145],[2.4,1.186],[2.6,1.185],[3,1.13],[3.5,1.02],[3.9,.93],[4.1,.89]],peak:2.45,w:[[1.1,.68],[1.8,.745],[2.5,.72],[3.2,.57],[4.1,.36]],tum:[[1.1,.5],[2.4,.46],[4.1,.8]],bf:.5,br:.34,crown:.045,r:.1},draw(n,t,e){n.bort(1.06,.333,.37,.012,.12),n.bort(3.73,.35,.39,.018,.18),n.qirra("top",[[.14,.3],[.24,.6],[.34,1],[.44,1.4]],.02,.1,.06,{uch:.1,uch2:0}),n.qirra("side",[[1.35,.7],[1.9,.72],[2.6,.78],[3.2,.87],[3.9,.9]],.016,.06,.12),n.qirra("side",[[1.55,.33],[1.92,.53],[2.42,.645],[2.9,.77],[3.2,.835]],[[0,0],[.15,.026],[.72,.03],[1,0]],.1,.1),n.arch(1.06,.333,.37),n.arch(3.73,.35,.39),n.where((s,r)=>N(r[1]-.55,s[2]-1.98),"gloss",{on:"c"}),Mt(n,{rul:1.98,old:2.46,rang:["#1a1b1e",0,.75,0],tikuv:["#f97316",0,.5,0]});let i=[[1.54,.855],[1.82,.985],[2.12,1.078],[2.45,1.078],[2.78,.98],[2.92,.895],[2.3,.842]];ut(n,"side",i,{r:.035,h:.01}),n.line("side",at(i,.035),.015,"gloss",{on:"c",closed:!0,up:.005}),ut(n,"front",[[0,.675],[.62,.675],[.66,.71],[.49,1.045],[.4,1.095],[0,1.125]],{r:.035,h:.028}),ut(n,"top",[[0,2.02],[.4,2.05],[.42,2.48],[0,2.5]],{r:.04,h:.02}),n.paint("top",[[0,2.85],[.22,2.9],[.34,3.3],[.26,3.95],[0,4]],"carbon",{on:"c",min:.02,of:["glass","body","gloss"]}),B(t,"body"),t.box(.26,.09,.4,0,1.125,2.7,{tz:.5,tx:.8,sz:.08}),B(t,"gap"),t.box(.2,.055,.02,0,1.14,2.495),n.paint("side",[[1.62,.34],[1.92,.53],[2.42,.645],[2.88,.765],[3.18,.825],[3.26,.66],[3.12,.45],[2.7,.32],[2,.235]],"gloss",{min:.02}),$(n,"side",[[2.84,.45],[3.11,.49],[3.2,.66],[3.1,.785],[2.9,.72]],{in:.12,r:.03,katak:.05}),n.line("side",[[1.62,.815],[1.53,.6],[1.57,.34]],.007,"gap"),n.line("side",[[1.4,.145],[3.32,.155]],.055,"carbon",{up:.035}),n.paint("front",[[.5,.455],[.72,.49],[.91,.612],[.945,.73],[.84,.728],[.69,.636],[.52,.562]],"gloss",{min:.02,s:[0,1],r:.02,in:.01}),dt(n,"front",[[.52,.47],[.72,.503],[.895,.62],[.925,.715],[.84,.708],[.7,.62],[.545,.55]],{in:.045,s:[0,1],r:.015,linza:[[.665,.552,.024],[.775,.612,.024]],drl:[[[[.905,.698],[.875,.632],[.73,.53],[.56,.492]],.015]]}),$(n,"front",[[0,.155],[.44,.16],[.5,.27],[.3,.32],[0,.32]],{in:.08,r:.02,yot:2,w:.012}),$(n,"front",[[.54,.165],[.82,.2],[.915,.4],[.81,.455],[.62,.39]],{in:.1,r:.03,katak:.05}),n.line("front",[[0,.13],[.6,.135],[.9,.18]],.032,"carbon",{up:.07}),n.paint("top",[[.16,.6],[.42,.54],[.48,.93],[.2,1.03]],"gloss",{on:"k",r:.04,in:.045}),kt(n,"top",0,.17,.026,"gloss"),$(n,"rear",[[0,.41],[.6,.43],[.88,.6],[.9,.78],[.66,.835],[0,.8]],{in:.1,r:.03,katak:.045,km:"gloss"}),n.line("rear",[[.36,.838],[.62,.858],[.84,.818],[.91,.76],[.892,.62],[.76,.51]],.017,"red",{up:.008,smooth:4}),jt(t,[[0,.66]],4.56,.09,"satin",.24),n.paint("rear",[[0,.17],[.62,.19],[.82,.37],[.72,.415],[0,.4]],"carbon",{in:.07,min:.02,wall:"carbon"}),Jt(t,[.12,.28,.44,.6],4.42,.18,.38,.38,"carbon"),Be(t,.84,4.24,1.03,.28,{bow:.1,tilt:-.06,m:"body",endm:"carbon",end:.05,leg:[[.38,.74,4.1]],arc:.05}),Et(n,.99,1.68,.985,.2,{h:.1,d:.13,e:.45}),n.floor(.12)},plate:[[.3,0],[.5,4.52]]};ct.koenig={qanot:!0,L:4.61,W:2.03,H:1.21,wz:[1.02,3.72],color:"#f8fafc",wheel:[{R:.336,w:.265,rim:.258},{R:.357,w:.325,rim:.272}],rim:{kind:"twin",n:7,wa:.16,wb:.11,in:.2,out:.48,col:"carbon",side:"gloss",cal:"#f97316",deep:.06,lock:"amber"},bot:[[0,.12],[.5,.1],[3.2,.12],[4.1,.2],[4.61,.36]],sh:[[0,.5],[.12,.6],[.45,.76],[1.02,.87],[1.5,.86],[2.2,.87],[3,.94],[3.72,.985],[4.2,.95],[4.61,.87]],top:[[0,.5],[.12,.56],[.45,.66],[1,.76],[1.5,.83],[2.2,.9],[3.3,.98],[4.2,.96],[4.61,.87]],w:[[0,.92],[.45,.99],[1.02,1.006],[1.7,.95],[2.3,.94],[3,.985],[3.72,1.013],[4.2,.985],[4.61,.9]],sec:[[0,[.06,.02,0,.01,.05,.11,.2]],[1.02,[.05,.02,0,0,.03,.08,.18]],[2.1,[.1,.05,.02,0,.03,.06,.12]],[3.72,[.05,.02,0,0,.035,.09,.2]],[4.61,[.14,.06,.01,0,.03,.08,.17]]],nose:[[0,.02],[.2,0],[.5,.03],[.8,.09],[1,.18]],tail:[[0,.3],[.3,.12],[.6,.02],[.85,0],[1,.05]],front:[.8,.25,3.3],back:[.7,.2,3.4],lk:2,cab:{top:[[1.06,.78],[1.4,.95],[1.75,1.1],[2.05,1.185],[2.3,1.21],[2.55,1.205],[2.95,1.14],[3.4,1.05],[3.9,.97],[4.1,.94]],peak:2.35,w:[[1.06,.72],[1.8,.79],[2.5,.765],[3.1,.63],[4.1,.42]],tum:[[1.06,.5],[2.3,.44],[4.1,.8]],bf:.52,br:.34,crown:.045,r:.11},draw(n,t,e){n.bort(1.02,.336,.376,.012,.13),n.bort(3.72,.357,.398,.02,.19),n.qirra("top",[[.24,.14],[.36,.6],[.5,1.05]],.022,.12,.06,{uch:.06,uch2:.05}),n.qirra("side",[[1.38,.42],[2,.37],[2.5,.43],[2.9,.6]],[[0,0],[.3,.022],[.72,.018],[1,0]],.16,.08),n.qirra("side",[[1.4,.8],[2.1,.82],[2.9,.865],[3.6,.915],[4.3,.9]],.01,.05,.12),n.arch(1.02,.336,.376),n.arch(3.72,.357,.398),Mt(n,{rul:1.86,old:2.36,oxir:2.86,rang:["#1a1a1e",0,.6,0],tikuv:["#f97316",0,.5,0]});let i=s=>r=>N(r[1]-(.918+s+V(0,r[2]-2.2)*.1-V(0,2.1-r[2])*.3),1.135-s+r[0]*.02-r[1]+V(0,1.95-r[2])*.8,2.92-s-r[2],r[2]-1.16-s);n.where(i(0),"qora",{on:"c"}),n.where(i(.016),"glass",{on:"c",of:["qora"]}),ut(n,"front",[[0,.765],[.69,.765],[.72,.8],[.52,1.1],[0,1.135]],{r:.03,h:.024}),n.line("side",[[2.4,.92],[2.42,1.135]],.05,"gloss",{on:"c",up:.003}),n.paint("top",[[0,2.8],[.24,2.84],[.36,3.2],[.28,3.98],[0,4]],"carbon",{on:"c",min:.02}),ut(n,"top",[[0,3],[.18,3.05],[.22,3.7],[0,3.75]],{r:.03,h:.02,of:["carbon"]}),n.line("top",[[0,1.98],[0,2.75]],.16,"carbon",{on:"c",up:.002,of:["body"]}),n.line("top",[[0,.4],[0,1.1]],.16,"carbon",{on:"k",up:.002}),n.line("side",[[1.56,.885],[1.46,.62],[1.52,.32],[1.64,.22],[2.62,.22],[2.76,.5],[2.8,.75],[2.74,.935]],.007,"gap",{smooth:4}),$(n,"side",[[2.62,.35],[2.98,.42],[3.24,.62],[3.26,.82],[3.04,.882],[2.88,.74],[2.8,.54]],{in:.13,r:.03,katak:.05,devor:"body"}),n.paint("side",[[1.52,.35],[2.5,.29],[2.62,.42],[1.6,.46]],"carbon",{min:.02}),n.line("side",[[1.36,.15],[3.32,.16]],.07,"carbon",{up:.055}),n.line("top",[[.14,.2],[.44,.3],[.62,.7],[.66,1.15]],.006,"gap",{on:"k",smooth:4}),dt(n,"front",[[.47,.562],[.7,.592],[.9,.682],[.955,.787],[.83,.785],[.6,.7]],{in:.05,r:.02,s:[0,.95],linza:[[.655,.66,.027],[.765,.705,.027],[.855,.755,.022]],drl:[[[[.55,.6],[.72,.632],[.91,.735]],.013]]}),$(n,"front",[[0,.165],[.38,.17],[.46,.3],[.4,.405],[0,.425]],{in:.09,r:.03,katak:.045}),$(n,"front",[[.52,.175],[.84,.205],[.935,.42],[.87,.505],[.62,.445]],{in:.11,r:.03,katak:.045}),n.line("front",[[0,.12],[.6,.125],[.92,.165]],.036,"carbon",{up:.115}),kt(n,"top",0,.13,.03,"gold",["#1d4ed8",0,.3,.2,0]),$(n,"rear",[[0,.46],[.62,.48],[.9,.62],[.92,.8],[.6,.8],[0,.78]],{in:.08,r:.03,katak:.045,km:"gloss"}),dt(n,"rear",[[.46,.815],[.7,.8],[.93,.74],[.945,.845],[.74,.885],[.48,.875]],{in:.03,r:.02,s:[4,4.7],drl:[[[[.5,.845],[.72,.838],[.905,.792]],.02]]}),n.paint("rear",[[0,.18],[.62,.2],[.86,.38],[.76,.452],[0,.44]],"carbon",{in:.07,min:.02,wall:"carbon"}),jt(t,[[.13,.63]],4.66,.07,"satin",.22),n.line("rear",[[0,.54],[.24,.56],[.24,.71],[0,.73]],.016,"satin",{up:.07}),Jt(t,[.14,.3,.46,.62],4.44,.18,.42,.4,"carbon"),Be(t,.95,4.1,1.17,.36,{bow:.16,tilt:-.1,t:1.7,end:.11,leg:[[.34,.78,3.92]],legw:.17}),Et(n,1.03,1.58,1.035,.2,{h:.105,d:.15,m:"carbon",e:.45}),n.floor(.12)},plate:[[.31,0],[.52,4.57]]};ct.pagani={L:4.605,W:2.036,H:1.169,wz:[.95,3.745],color:"#94a3b8",wheel:[{R:.334,w:.255,rim:.248},{R:.352,w:.335,rim:.262}],rim:{kind:"twin",n:7,wa:.22,wb:.13,in:.24,out:.52,tw:.1,col:["#a8adb6",0,.2,.95,0],cal:"#c4161c",deep:.05,lock:"gold"},bot:[[0,.14],[.5,.11],[3.2,.12],[4.1,.2],[4.605,.36]],sh:[[0,.47],[.12,.57],[.45,.74],[.95,.84],[1.5,.8],[2.2,.82],[3,.91],[3.745,.96],[4.2,.92],[4.605,.84]],top:[[0,.47],[.12,.53],[.45,.62],[.95,.72],[1.5,.8],[2.2,.87],[3.3,.95],[4.2,.93],[4.605,.84]],w:[[0,.9],[.45,.985],[.95,1],[1.6,.91],[2.3,.9],[3,.97],[3.745,1.015],[4.2,.98],[4.605,.87]],sec:[[0,[.06,.02,0,.02,.07,.14,.23]],[.95,[.05,.02,0,0,.035,.09,.19]],[2.1,[.1,.05,.02,0,.04,.08,.14]],[3.745,[.05,.02,0,0,.04,.1,.21]],[4.605,[.14,.06,.02,0,.04,.1,.2]]],nose:[[0,.05],[.2,.01],[.5,.02],[.8,.08],[1,.17]],tail:[[0,.3],[.3,.12],[.6,.02],[.85,.01],[1,.08]],front:[.8,.29,3],back:[.75,.28,2.8],lk:1.9,cab:{top:[[1.08,.74],[1.45,.93],[1.8,1.075],[2.1,1.15],[2.35,1.169],[2.6,1.16],[3,1.095],[3.5,1],[4,.93],[4.2,.905]],peak:2.4,w:[[1.08,.7],[1.8,.76],[2.5,.74],[3.2,.6],[4.2,.42]],tum:[[1.08,.55],[2.4,.52],[4.2,.8]],bf:.48,br:.34,crown:.045,r:.1},draw(n,t,e){n.bort(.95,.334,.372,.014,.14),n.bort(3.745,.352,.392,.022,.2),n.qirra("top",[[.18,.14],[.3,.6],[.44,1.05]],.02,.16,.1,{uch:.06,uch2:.05}),n.qirra("side",[[1.36,.46],[1.9,.4],[2.5,.45],[2.9,.58]],[[0,0],[.3,.02],[.72,.015],[1,0]],.18,.09),n.qirra("side",[[1.4,.78],[2.1,.8],[2.9,.86],[3.6,.9]],.008,.06,.16),n.arch(.95,.334,.372),n.arch(3.745,.352,.392),n.where(a=>.27-a[1],"carbon",{on:"k"}),Mt(n,{rul:1.86,old:2.32,rang:["#7a2a1a",0,.55,0],tikuv:["#e5e7eb",0,.5,0]});let i=[[1.54,.872],[1.82,.98],[2.12,1.064],[2.42,1.06],[2.72,.962],[2.82,.888],[2.2,.855]];ut(n,"side",i,{r:.035,h:.01}),n.line("side",at(i,.035),.015,"gloss",{on:"c",closed:!0,up:.005}),ut(n,"front",[[0,.725],[.655,.725],[.695,.765],[.49,1.035],[.39,1.085],[0,1.11]],{r:.035,h:.026}),n.line("top",[[0,1.9],[0,2.85]],.07,"carbon",{on:"c",up:.004}),ut(n,"top",[[.08,2.02],[.4,2.05],[.42,2.5],[.08,2.55]],{r:.04,h:.02}),ut(n,"top",[[.06,2.85],[.3,2.9],[.38,3.25],[.3,3.85],[.06,3.9]],{r:.04,h:.02}),n.line("top",[[.2,3],[.2,3.8]],.02,"body",{on:"c",up:.004}),n.line("top",[[0,.36],[0,1.05]],.18,"carbon",{on:"k",up:.002}),n.line("side",[[1.58,.84],[1.46,.6],[1.5,.34],[1.62,.24],[2.54,.24],[2.66,.46],[2.68,.7],[2.6,.875]],.007,"gap",{smooth:4}),$(n,"side",[[2.76,.5],[3.04,.54],[3.22,.7],[3.12,.82],[2.88,.78]],{in:.12,r:.05,katak:.05,devor:"body"}),$(n,"side",[[1.4,.52],[1.58,.6],[1.55,.74],[1.36,.72]],{in:.06,r:.03,katak:.05}),n.line("side",[[1.32,.15],[3.32,.16]],.05,"carbon",{up:.035}),n.line("side",[[2.44,.72],[2.6,.73]],.018,"chrome",{up:.014});let s=Qt(0,.355,.27,40,.092).filter(a=>a[0]>=-1e-6).sort((a,l)=>a[1]-l[1]),r=[[0,.263],...s.filter(a=>a[1]>.265&&a[1]<.445),[0,.447]];$(n,"front",r,{in:.08,katak:.04,km:"steel"}),n.line("front",r,.014,"chrome",{up:.01}),$(n,"front",[[.42,.18],[.8,.21],[.89,.38],[.75,.455],[.48,.385]],{in:.09,r:.04,katak:.045}),dt(n,"front",[[.52,.525],[.7,.54],[.89,.628],[.915,.725],[.78,.727],[.58,.645]],{in:.045,r:.04,s:[0,.9],linza:[[.64,.595,.042,"led",.9],[.785,.657,.042,"led",.9]]}),n.line("front",[[.52,.48],[.7,.495],[.87,.567]],.013,"drl",{up:.006,smooth:3}),n.line("front",[[0,.14],[.6,.145],[.9,.185]],.032,"carbon",{up:.065}),kt(n,"top",0,.17,.03,"chrome",["#1d4ed8",0,.3,.2,0]);let o=[[0,.44],[.56,.46],[.86,.62],[.86,.78],[.56,.82],[0,.82]];$(n,"rear",o,{in:.08,r:.05,katak:.045,km:"gloss"}),n.line("rear",o,.016,"chrome",{up:.008}),ht(t,()=>{for(let[a,l]of[[.72,.7],[.6,.655],[.5,.59]]){let c=n.hit("rear",a,l,"k",!0),h=(c?c.p[2]:4.5-.4*a*a)-.035;t.set(...k.chrome),t.cylZ(.054,.1,26,a,l,h),t.set(...k.redl),t.cylZ(.044,.102,24,a,l,h+.002),t.set(...k.red),t.cylZ(.026,.104,20,a,l,h+.003)}}),t.set(...k.chrome),t.cylZ(.165,.1,36,0,.665,4.52),t.set(...k.gap),t.cylZ(.152,.104,36,0,.665,4.522),jt(t,[[.062,.727],[.062,.603]],4.6,.055,"satin",.18),n.paint("rear",[[0,.17],[.6,.19],[.82,.36],[.72,.415],[0,.395]],"carbon",{in:.06,min:.02,wall:"carbon"}),Jt(t,[.12,.28,.44,.58],4.42,.17,.38,.38,"carbon"),Et(n,1.02,1.44,1.065,.23,{h:.1,d:.11,e:.85,qiya:.12,a:[.7,.8,1.36],o:[.86,1,1.38],b:[.93,1.03,1.44],leg:"carbon",oyoq:[.045,.022],qalin:.012}),n.floor(.13)},plate:[[.23,-0],[.3,4.58]]};ct.mavsum={qanot:!0,...ct.porsche,W:1.95,color:"#7c3aed",rim:{kind:"twin",n:5,wa:.26,wb:.16,in:.24,out:.54,col:"gloss",cal:"#eab308",deep:.06,lock:"red"},draw(n,t,e){ct.porsche.draw(n,t,e),n.line("top",[[.13,.2],[.13,1.42]],.09,"white",{on:"k",up:.001}),n.line("top",[[.13,2.35],[.13,2.9]],.09,"white",{on:"c",up:.001}),n.paint("side",Qt(2.16,.6,.185,36),"white",{min:.02,of:["body"]}),n.text("side","51",2.16,.6,.2,"dark",{up:.003,w:.04}),n.line("side",[[.45,.34],[1,.3],[4.3,.42]],.05,"white",{up:.001}),n.line("front",[[0,.165],[.55,.165],[.84,.2]],.035,"carbon",{up:.1}),n.line("side",[[1.44,.2],[3.05,.2]],.06,"carbon",{up:.06}),Be(t,.86,4.12,1.24,.3,{bow:.02,tilt:-.16,end:.2,leg:[[.34,.93,4.06]],legw:.14})}};var B=(n,t)=>n.set(...Array.isArray(t)?t:k[t]),qi=(n,t)=>Math.sign(n)*bt(n)**t;function Se(n,t,e=!1){let i=t.length,s=t[0].length,r=(d,u)=>t[V(0,N(i-1,d))][e?(u+s)%s:V(0,N(s-1,u))],o=[0,0,0];for(let d of t)for(let u of d)for(let f=0;f<3;f+=1)o[f]+=u[f]/i/s;let a=t.map((d,u)=>d.map((f,p)=>{let m=r(u-1,p),g=r(u+1,p),x=r(u,p-1),v=r(u,p+1),y=[0,1,2].map(E=>g[E]-m[E]),_=[0,1,2].map(E=>v[E]-x[E]),b=[y[1]*_[2]-y[2]*_[1],y[2]*_[0]-y[0]*_[2],y[0]*_[1]-y[1]*_[0]],w=tt(...b);if(w>1e-10)return b.map(E=>E/w);let T=r(u?u-1:1,0),R=r(u?u-1:1,s>>1),S=[0,1,2].map(E=>f[E]-(T[E]+R[E])/2),L=tt(...S)||1;return S.map(E=>E/L)})),l=0;t.forEach((d,u)=>{u&&u<i-1&&d.forEach((f,p)=>{let m=e?[0,1,2].map(g=>t[u].reduce((x,v)=>x+v[g],0)/s):o;l+=a[u][p][0]*(f[0]-m[0])+a[u][p][1]*(f[1]-m[1])+a[u][p][2]*(f[2]-m[2])})});let c=l<0?-1:1,h=(d,u,f,p,m,g)=>{let x=[p,m,g].map((v,y)=>y&&y<0?v:v.map(_=>_*c));c>0?n.tri(d,u,f,x[0],x[1],x[2]):n.tri(d,f,u,x[0],x[2],x[1])};for(let d=0;d<i-1;d+=1)for(let u=0;u<(e?s:s-1);u+=1){let f=(u+1)%s;h(t[d][u],t[d+1][u],t[d+1][f],a[d][u],a[d+1][u],a[d+1][f]),h(t[d][u],t[d+1][f],t[d][f],a[d][u],a[d+1][f],a[d][f])}}function Dl(n,t,e,i,s){B(n,s);let r=0;e.forEach((o,a)=>{let l=e[(a+1)%e.length];r+=o[0]*l[1]-l[0]*o[1]}),r<0&&(e=[...e].reverse());for(let o=1;o<e.length-1;o+=1)for(let a of[1,-1]){let l=[e[0],e[o],e[o+1]].map(([c,h])=>[t+a*i/2,h,c]);a>0?n.tri(l[0],l[2],l[1]):n.tri(l[0],l[1],l[2])}e.forEach((o,a)=>{let l=e[(a+1)%e.length],c=[t-i/2,o[1],o[0]],h=[t+i/2,o[1],o[0]],d=[t+i/2,l[1],l[0]],u=[t-i/2,l[1],l[0]];n.quad(c,h,d,u)})}function Wi(n,t,e,i){let s=[];n.forEach((o,a)=>{let l=n[(a+1)%n.length],c=o[0]*t+o[1]*e-i,h=l[0]*t+l[1]*e-i;if(c>0!=h>0){let d=c/(c-h);s.push([o[0]+(l[0]-o[0])*d,o[1]+(l[1]-o[1])*d])}}),s.sort((o,a)=>(o[0]-a[0])*e-(o[1]-a[1])*t);let r=[];for(let o=0;o+1<s.length;o+=2)r.push([s[o],s[o+1]]);return r}function $(n,t,e,i={}){let s=i.in??.05,r=e.some(x=>x[2])||i.r?at(e,e.map(x=>t!=="side"&&x[0]<1e-6?0:x[2]??i.r??0)):e,o=e.map(x=>x[0]),a=e.map(x=>x[1]),l=N(...o),c=V(...o),h=N(...a),d=V(...a);n.paint(t,e,i.m||"mesh",{in:n.q<.3?0:s,r:i.r,min:i.min??.02,on:i.on||"k",s:i.s,wall:i.devor||"gloss"});let u={up:i.up??s*.45,on:i.on||"k"},f=i.tm||"gloss",p=i.w??.012,m=x=>{let[v,y]=x,_=tt(y[0]-v[0],y[1]-v[1])||1,b=w=>t!=="side"&&w[0]<1e-4?0:p*.5+.004;return _<p*1.5+.01?null:[[v[0]+(y[0]-v[0])/_*b(v),v[1]+(y[1]-v[1])/_*b(v)],[y[0]-(y[0]-v[0])/_*b(y),y[1]-(y[1]-v[1])/_*b(y)]]},g=x=>{let v=m(x);v&&n.line(t,v,p,f,u)};if(i.yot)for(let x=1;x<=i.yot;x+=1)for(let v of Wi(r,0,1,K(h,d,x/(i.yot+1))))g(v);if(i.tik)for(let x=i.x0??.5;x<i.tik;x+=1)for(let v of Wi(r,1,0,K(l,c,x/i.tik)))g(v);if(i.katak&&n.q>.55)for(let x of[1,-1])for(let v=-3;v<6;v+=i.katak)for(let y of Wi(Hi(r,.008,t!=="side"),.62,.78*x,v))tt(y[0][0]-y[1][0],y[0][1]-y[1][1])>.02&&n.line(t,y,.005,i.km||"plastic",{off:.01,step:.06,on:i.on||"k"});i.hoshiya&&n.line(t,r,i.hoshiya[0],i.hoshiya[1],{closed:e[0][0]>1e-6,up:i.hoshiya[2]??.008,butun:!0})}function dt(n,t,e,i={}){let{g:s}=n,r=i.in??.05,o=t==="rear"?-1:1,a=!n.tiniq;n.paint(t,e,a?o>0?"lamp":"redg":i.ich||"uya",{in:a?0:r,wall:i.devor||"gloss",oyna:i.oyna===void 0?o>0?"shisha":"qizil":i.oyna,r:i.r,min:.02,s:i.s,on:"k"}),n.q>=.2&&ht(s,()=>{for(let[l,c,h,d="led",u=1]of i.linza||[]){let f=[[0,0],[h,0],[-h,0],[0,h],[0,-h]].map(([v,y])=>n.hit(t,V(0,l+v),c+y,"k",!0)).filter(Boolean);if(!f.length)continue;let p=o>0?V(...f.map(v=>v.p[2])):N(...f.map(v=>v.p[2])),m=p+o*(a?-.004:.006),g=V(.03,r*.8),x=n.q<.5?12:26;B(s,"qaytar"),s.cylZ(h*1.1,g,x,l,c,m+o*(g/2+.004)),B(s,"lens"),s.cylZ(h*.98,g,x,l,c,m+o*(g/2+.001)),u&&(B(s,d),s.cylZ(h*.52*u,g,x>16?16:8,l,c,m+o*g/2-o*.001))}});for(let[l,c,h,d,u="led"]of i.led||[])n.paint(t,at([[l-h/2,c-d/2],[l+h/2,c-d/2],[l+h/2,c+d/2],[l-h/2,c+d/2]],N(h,d)*.25),u,{min:.02,s:i.s,on:"k"});for(let[l,c=.014,h=o>0?"drl":"red",d]of i.drl||[])n.line(t,l,c,h,{up:a?.002:d??r*.4,on:"k"})}function Et(n,t,e,i,s=.22,r={}){let{g:o}=n,a=(r.h??.135)/2,l=r.d??.13,c=s/2,h=r.qiya??.3,d=n.q<.5?6:14,u=n.q<.5?6:12,f=r.e??.5,p=r.past===void 0?"gloss":r.past,m=r.yb??(n.at?n.at.sh(e):i-.12)-.02,g=(_,b)=>{let w=qi(rt(_),f+.1),T=bt(ot(_))**f,R=qi(rt(b),.7)*T*(1-.1*w);return[t+w*c,i+R*a,e-l*T*bt(ot(b))**.85+h*c*(w+1)]},x=n.hit("side",e+(r.ds??.05),m)||{p:[t-c-.08,m,e+.05]},v=r.a||[x.p[0]-.015,m,e+(r.ds??.05)],y=r.b||[t-c*.55,i-a*.78,e+.012];ht(o,()=>{let _=Array.from({length:d+1},(M,P)=>-st/2+st*P/d),b=(M,P,D)=>Array.from({length:D+1},(H,q)=>M+(P-M)*q/D),w=-.32;B(o,r.m||"body"),Se(o,_.map(M=>b(p?w:-st/2,st/2,p?Math.round(u*.66):u).map(P=>g(M,P)))),p&&(B(o,p),Se(o,_.map(M=>b(-st/2,w,Math.max(2,Math.round(u*.34))).map(P=>g(M,P)))));let T=[..._.map(M=>g(M,st/2)),...[..._].reverse().map(M=>g(M,-st/2))],R=(M,P)=>T.map(D=>[t+(D[0]-t)*M,i+(D[1]-i)*M,D[2]+P]),S=T,L=R(.97,.022),E=R(.86,.02),I=R(.86,.01),z=T.length,A=[t,i,I.reduce((M,P)=>M+P[2],0)/z];for(let M=0;M<z;M+=1){let P=(M+1)%z;B(o,r.m||"body"),p&&(S[M][1]+S[P][1])/2<i-a*.3&&B(o,p),o.dquad(S[M],S[P],L[P],L[M]),B(o,"gloss"),o.dquad(L[M],L[P],E[P],E[M]),o.dquad(E[M],E[P],I[P],I[M]),B(o,"koz"),o.tri(I[M],I[P],A,[0,0,1],[0,0,1],[0,0,1])}if(r.oyoq!==0){B(o,r.leg||"gloss");let M=r.o||[K(v[0],y[0],.55),K(v[1],y[1],.25),K(v[2],y[2],.4)],P=6,[D,H]=r.oyoq||[.055,.04],q=r.qalin??.016;Se(o,b(0,1,P).map(U=>{let Z=1-U,Y=[0,1,2].map(J=>Z*Z*v[J]+2*Z*U*M[J]+U*U*y[J]),W=K(D,H,U);return b(0,7,7).map(J=>{let C=J/8*Tt;return[Y[0],Y[1]+rt(C)*q,Y[2]+ot(C)*W]})}),!0)}})}function jt(n,t,e,i=.045,s="chrome",r=.14,o={}){let a=o.burchak||24;ht(n,()=>{for(let[l,c]of t)n.push(l,c,e-r/2,0,0,o.bur||0,o.oval||1,1,1),B(n,s),n.cylZ(i,r,a,0,0,0),B(n,o.ichm||"steel"),n.cylZ(i*.9,r,a,0,0,.002),B(n,"gap"),n.cylZ(i*.82,r,a,0,0,.004),n.pop()})}function Rt(n,t,e,i="body",s=.21,r={}){if(n.q<.5){n.line("side",[[t,e],[t+s,e+.004]],.022,i==="body"?"soya":i);return}let o=.003,a=[0,.08,.3,.7,.92,1].map(l=>[l,n.hit("side",t+s*l,e+o*l,"k",!0)]);a.some(l=>!l[1])||(n.paint("side",at([[t+s*.16,e-.03],[t+s*.82,e-.028],[t+s*.82,e+.024],[t+s*.16,e+.022]],.022),"soya",{in:.01,wall:"soya",on:"k"}),ht(n.g,()=>{B(n.g,i),Se(n.g,a.map(([l,c])=>{let h=l<.01||l>.99,d=h?.007:r.h??.0115,u=h?-.004:l<.1||l>.9?.01:.02;return Array.from({length:8},(f,p)=>{let m=p/8*Tt;return[c.p[0]+u+ot(m)*.007,c.p[1]+qi(rt(m),.7)*d,t+s*l]})}),!0)}))}function ut(n,t,e,i={}){let s=at(e,e.map(o=>t!=="side"&&o[0]<1e-6?0:o[2]??i.r??.035)),r={on:"c",min:.02,s:i.s,of:i.of};n.paint(t,s,i.h===0?"glass":"qora",r),i.h!==0&&n.paint(t,Hi(s,i.h??.022,t!=="side"),"glass",{...r,of:["qora"]})}function te(n,t){ut(n,"side",t.dlo,{r:t.r??.03,h:t.h??.012}),t.old&&ut(n,"front",t.old,{s:[0,t.olds??n.D.L*.6],h:t.oh??.03}),t.orqa&&ut(n,"rear",t.orqa,{s:[n.D.L*.45,n.D.L],h:.03});for(let[e,i,s=.06,r="gloss"]of t.ust||[])n.line("side",[e,i],s,r,{on:"c",up:.0015});if(t.xrom){let e=at(t.dlo,t.r??.03);n.line("side",e,t.xw??.016,t.xrom,{on:"c",closed:!0,up:.006})}}function Mt(n,t={}){if(!n.tiniq)return;let{D:e,g:i}=n,s=e.cab,r=lt(s.top),o=lt(s.w),a=s.belt?lt(s.belt):n.at.sh,l=s.top[0][0],c=s.top[s.top.length-1][0],h=t.peak??s.peak,d=e.H<1.36,u=t.oxir??(d?h+.42:c-.1),f=r(h),p=t.rang||"charm",m=t.ich||"ich",g=t.x??o(h)*.47,x=t.pol??n.at.bot(h)+.1,v=t.rul??h-(d?.42:.62),y=t.old??h+(d?.16:.1),_=n.q<.5?10:16,b=n.q<.5?20:34,w=l+.04,T=N(u,c)+.02,R=V(...s.w.map(C=>C[1])),S=Array.from({length:_+1},(C,F)=>Array.from({length:b+1},(j,X)=>n.hit("top",R*F/_,K(w,T,X/b),"c")?.p[1]??-9)),L=S.map((C,F)=>C.map((j,X)=>{let et=9;for(let pt=V(0,F-1);pt<=N(_,F+1);pt+=1)for(let ft=V(0,X-1);ft<=N(b,X+1);ft+=1)et=N(et,S[pt][ft]);return et})),E=(C,F,j=L)=>{let X=N(_-.001,V(0,C/R*_)),et=N(b-.001,V(0,(F-w)/(T-w)*b)),pt=X|0,ft=et|0,xt=j[pt][ft],wt=j[pt+1][ft],$t=j[pt][ft+1],pe=j[pt+1][ft+1];return N(xt,wt,$t,pe)<0?-1:K(K(xt,wt,X-pt),K($t,pe,X-pt),et-ft)},I=8,z=Array.from({length:I+1},(C,F)=>K(l+.05,u+.01,F/I)),A=lt([...z,l+.2,v-.1].sort((C,F)=>C-F).map(C=>[C,C>v?a(C)-.015:N(a(C)-.015,N(...[0,.12,.25,.4,.55,.7,.85,1].map(F=>n.hit("top",F*(o(C)-.04),C,"k",!0)?.p[1]??9))-.03)])),M=C=>{let F=9;for(let j of[A(C)-.01,A(C)-.1,A(C)-.22,K(x,A(C),.45)]){let X=n.hit("side",C,j,"k",!0);X&&(F=N(F,X.p[0]))}return F>8?.12:F},P=lt(z.map(C=>[C,M(C)])),D=C=>V(.12,N(o(C)-.04,P(C)-.045));n.where((C,F)=>N(C[2]-l-.02,u+.06-C[2],F[1]*6-2.4,o(C[2])-.02-C[0],(E(C[0],C[2],S)-C[1]-.012)*3),"qora",{on:"k",of:["body","gloss","carbon","dark"]}),n.where((C,F)=>N(o(C[2])-.035-C[0],C[2]-l-.06,u-C[2],F[1]*9-1.5,(E(C[0],C[2])-C[1]-.03)*3),null,{on:"k",of:["body","gloss","carbon","dark","qora"]}),ht(i,()=>{B(i,m);for(let j=0;j<I;j+=1){let[X,et]=[z[j],z[j+1]];i.quad([D(X),x,X],[D(et),x,et],[D(et),A(et),et],[D(X),A(X),X]),i.quad([0,x,X],[0,x,et],[D(et),x,et],[D(X),x,X])}let C=z[0],F=z[I];i.quad([0,x,C],[D(C),x,C],[D(C),A(C),C],[0,A(C),C]),i.quad([D(F),x,F],[0,x,F],[0,A(F),F],[D(F),A(F),F]),B(i,p);for(let j=1;j<I-1;j+=1){let[X,et]=[z[j],z[j+1]];et<v-.1||X>u-.15||i.quad([D(X)-.012,A(X)-.3,X],[D(et)-.012,A(et)-.3,et],[D(et)-.03,A(et)-.02,et],[D(X)-.03,A(X)-.02,X])}});let H=v-.1,q=N(H-.25,l+.2),U=N(A(q),A(H))-.005,Z=2*N(D(q),D(H))-.02;B(i,t.torpedo||"charm"),i.box(Z*.92,.2,H-q,0,U-.22,(H+q)/2,{tx:.98}),B(i,m),i.box(Z*.9,.26,.05,0,U-.3,H+.005,{sz:-.05}),n.q>.55&&(B(i,"gloss"),i.box(.3,.1,.012,.02,U-.06,H+.01,{sz:-.02}),i.box(.26,.1,.012,-g,U-.05,H+.02,{sz:-.02})),B(i,m),i.box(.2,.2,V(.3,y-H+.1),0,x+.02,(y+H)/2+.05),i.push(-g,U-.03,v,-.42,0,0),B(i,"gloss"),i.ring(.178,.014,26,6),i.box(.3,.045,.02,0,-.03,0),i.cylZ(.05,.05,14,0,0,-.01),i.push(0,0,-.12),i.cylZ(.03,.22,8,0,0,0),i.pop(),i.pop();let Y=f-(d?.155:.145),W=V(x+.1,f-(d?.84:.95)),J=(C,F,j,X)=>{let et=X?.14:d?.22:.15,pt=Y-(X?.05:0),ft=pt-.17-W;if(B(i,p),i.box(j,.15,.48,C,W-.08,F-.22,{tz:.96}),i.box(j*.92,ft,.12,C,W,F,{tx:.84,tz:.7,sz:et}),!X)for(let xt of[-1,1])i.box(.07,ft*.82,.19,C+xt*j*.45,W,F-.035,{tx:.7,tz:.55,sz:et*.8}),i.box(.07,.17,.44,C+xt*j*.46,W-.03,F-.24,{tz:.9});if(i.box(.26,.17,.085,C,pt-.165,F+et+.015,{tx:.84,tz:.7,sz:-.012}),n.q>.55&&t.tikuv){B(i,t.tikuv);for(let xt of[-1,1])i.box(.012,ft*.8,.006,C+xt*j*.2,W+.06,F-.062,{sz:et*.8})}};if(!t.bosh)for(let C of[-1,1])J(C*g,y,.5);if(t.orqa){B(i,p);for(let C of[-1,1])J(C*g,t.orqa,D(t.orqa)*.92,!0);t.yuk||(B(i,m),i.box(D(t.orqa+.25)*1.9,.03,V(.1,u-t.orqa-.22),0,A(t.orqa+.3)-.035,(u+t.orqa+.2)/2))}if(!t.orqa&&d){B(i,m);let C=r(N(u,c))-.06;C>A(u)&&i.box(D(u)*1.7,C-A(u)+.05,.04,0,A(u)-.05,u-.01,{tx:.72})}if(n.q>.55){let C=t.kozgu??K(l,h,.62);B(i,"gloss"),i.box(.24,.055,.025,0,r(C)-.135,C+.06),B(i,"koz"),i.box(.22,.043,.004,0,r(C)-.129,C+.075)}}function kt(n,t,e,i,s,r="chrome",o){let a=n.hit(t,e,i);if(!a)return;let{g:l}=n,c=a.n,h=Math.atan2(c[0],c[2]),d=Math.asin(V(-1,N(1,c[1]))),u=()=>{l.push(a.p[0],a.p[1],a.p[2],-d,h,0),B(l,r),l.cylZ(s,.012,20,0,0,0),o&&(B(l,o),l.cylZ(s*.8,.014,20,0,0,0)),l.pop()};e>.02?ht(l,u):u()}function Gn(n,t,e="body"){let{g:i,D:s}=n,r=lt(s.cab.top)(t)-.008;B(i,e);let o=6;Se(i,Array.from({length:o+1},(a,l)=>{let c=l/o,h=.055*rt(st*N(1,c*.62+.02))**.8*(c<.97?1:.8),d=.026*rt(st*N(1,.12+c*.8));return[[-d,r,t+c*.15],[-d*.5,r+h*.8,t+c*.15+.012],[0,r+h,t+c*.15+.016],[d*.5,r+h*.8,t+c*.15+.012],[d,r,t+c*.15]]}))}var Jt=(n,t,e,i,s,r=.42,o="gloss",a=.012)=>ht(n,()=>{for(let l of t)Dl(n,l,[[e-r,i-.015],[e-.03,i+(s-i)*.22],[e,s-.02],[e-.05,s+.02],[e-r,i+.06]],a,o)});function Xi(n,t,e,i,s,r="carbon",o={}){let a=n.q<.5?6:14,l=[];for(let c=0;c<=a;c+=1){let h=t*c/a,d=(o.bow??.1)*(h/t)**2.4,u=c===a?.7:1,f=n.hit("top",h,e-d),p=n.hit("top",h,i-d-.012);if(!f||!p)return;let m=p.p[1]+s*u;l.push([[h,f.p[1]-.004,e-d],[h,K(f.p[1],m,.45)-.004,K(e,i,.55)-d],[h,m,i-d],[h,m-.012,i-d+.004],[h,p.p[1]-.02,i-d-.03]])}ht(n.g,()=>{B(n.g,r),Se(n.g,l.map(c=>c.slice(0,3))),Se(n.g,l.map(c=>c.slice(2)))})}function Be(n,t,e,i,s=.28,r={}){let o=[[0,0],[.06,.035],[.3,.055],[.7,.035],[1,0],[.7,.008],[.3,.008]].map(([u,f])=>[u*s,f*(r.t??1)*s*1.6]),a=r.tilt??-.12,l=o.map(([u,f])=>[u*ot(a)-f*rt(a),u*rt(a)*-1+f*ot(a)]),c=10,h=r.bow??.04,d=u=>u/c*t;ht(n,()=>{B(n,r.m||"carbon");for(let u=0;u<c;u+=1){let f=d(u),p=d(u+1),m=h*(f/t)**2,g=h*(p/t)**2,x=v=>(r.arc??0)*(v/t)**2;for(let v=0;v<l.length;v+=1){let y=l[v],_=l[(v+1)%l.length];n.quad([f,i+y[1]-x(f),e+y[0]+m],[f,i+_[1]-x(f),e+_[0]+m],[p,i+_[1]-x(p),e+_[0]+g],[p,i+y[1]-x(p),e+y[0]+g])}}r.end!==0&&(B(n,r.endm||r.m||"carbon"),n.box(.018,r.end??.13,s*1.12,t,i-(r.end??.13)*.62,e+h+s*.5));for(let[u,f,p]of r.leg||[])B(n,r.legm||"gloss"),n.beam([u,f,p],[u,i-.022,e+s*.42],.022,r.legw??.1)})}var Hs=(n,t,e,i,s)=>n.where(r=>N(t+r[2]*.05-r[0],e-r[2],(r[1]-i)*2),s,{on:"k"});function Vs(n,t,e,i,s,r,o){let a=o?1:-1,l=[[0,.085],[i*.8,.075],[i*.97,.045],[i+.012,-.02],[i+.014,-.26]];ht(n,()=>{for(let c=0;c<l.length-1;c+=1){let[h,d]=[l[c],l[c+1]],u=(f,p,m)=>[f[0]+(f[0]>i*.9?m:0),p,t+a*(f[1]+(f[0]>i*.9?0:m))];B(n,r),n.dquad(u(h,e,-.015),u(d,e,-.015),u(d,e+s*.3,0),u(h,e+s*.3,0)),n.dquad(u(h,e+s*.3,0),u(d,e+s*.3,0),u(d,e+s*.7,0),u(h,e+s*.7,0)),n.dquad(u(h,e+s*.7,0),u(d,e+s*.7,0),u(d,e+s,-.02),u(h,e+s,-.02)),B(n,"rubber"),n.dquad(u(h,e+s*.4,.006),u(d,e+s*.4,.006),u(d,e+s*.6,.006),u(h,e+s*.6,.006))}})}ct.taxi={...ct.jiguli,color:"#e8b51c",draw(n,t,e){ct.jiguli.draw(n,t,e),B(t,"dark"),t.box(.62,.03,.22,0,1.435,2.12),t.set("#ffd23a",1.5,.4,0),t.box(.54,.13,.16,0,1.465,2.12,{tx:.94,tz:.8});for(let i=0;i<14;i+=1)for(let s of[0,1])(i+s)%2===0&&n.paint("side",[[1.1+i*.125,.7+s*.05],[1.225+i*.125,.7+s*.05],[1.225+i*.125,.75+s*.05],[1.1+i*.125,.75+s*.05]],"dark",{on:"k",of:["body"]})}};var Nl={sedan:"bmw",suv:"range",super:"porsche",hyper:"koenig",van:"damas",truck:"kamaz",bus:"bus",cyber:"cyber",fly:"tesla"},ks=n=>ct[n.id]&&n.id!=="taxi"?n.id:Nl[n.style]||"bmw";function Ws(n){let t=ct[n],e=t.sh&&lt(t.top),i=t.cab&&lt(t.cab.top),s=t.Lb||t.L,r=t.cab&&t.cab.top;return{id:n,L:t.L,W:t.W,H:t.H,color:t.color,tepa:o=>{let a=o+t.L/2;return e?V(a<=s?e(a):0,a>=r[0][0]&&a<=r[r.length-1][0]?i(a):0):a<2.36?K(1.02,1.79,V(0,a)/2.36):K(1.79,1.31,N(1,(a-2.36)/3.2))}}}var Ul={sport:{kind:"twin",n:5,wa:.28,wb:.18,in:.24,out:.52,col:["#9ca3af",0,.2,.85,0],side:"gloss"},yulduz:{kind:"spoke",n:5,wa:.55,wb:.22,col:["#f8fafc",0,.2,.6,0],side:["#cbd5e1",0,.3,.6,0]},neon:{glow:"#22d3ee"},oltin:{kind:"Y",n:6,wa:.24,wb:.14,fork:.42,out:.52,col:["#facc15",0,.2,.9,0],side:["#a16207",0,.3,.9,0]}};function Fl(n,t,e,i){if(!e.sh||e.Lb&&e.Lb<3||e.L>7)return;let s=lt(e.bot),r=lt(e.w),o=e.wz[0]+e.wheel[0].R+.12,a=e.wz[1]-e.wheel[1].R-.12;if(i.kit){n.line("side",[[o,s(o)+.05],[a,s(a)+.05]],.08,"gloss",{up:.05});let h=s(0)+.045,d=r(0);n.line("front",[[0,h],[d*.6,h+.005],[d*.97,h+.035]],.05,"gloss",{up:.07}),n.line("rear",[[0,s(e.L)+.05],[r(e.L)*.8,s(e.L)+.06]],.05,"gloss",{up:.05})}if(e.qanot)return;if(e.H>1.6){let h=e.cab.top,d=h[h.length-1][0],u=lt(h);for(;u(d)<e.H-.12;)d-=.02;B(t,"gloss"),t.box(lt(e.cab.w)(d)*1.45,.035,.34,0,u(d)-.005,d+.08,{tz:.9});return}let l=e.L-.42,c=lt(e.top)(l);Be(t,r(l)*.86,l,c+.17,.26,{bow:.06,end:.1,leg:[[.42,c-.06,l+.1]]})}function Yi(n,t={},e=1,i=e>=.3){let s=ct[n];if(!s)return null;let r=new Bn(s,e,i),o=t||{},a=r.g;s.sh&&r.shell(),s.cab&&r.cabin(),s.draw(r,a,o),s.sh&&s.H<1.7&&e>=.3&&n!=="jiguli"&&r.where(u=>r.at.bot(u[2])+.034-u[1],"dark",{on:"k"}),(o.kit||o.spoiler)&&Fl(r,a,s,o);let l={...s.mats};o.finish&&(l.body=l.roof=["#ffffff",0,.05,1,1]),o.tint&&(l.glass=["#010203",0,.03,.75],l.shaffof={glass:["#010203",.03,.3,.93]});let c={...s.rim,...Ul[o.wheels]||{}};o.rims&&(c.col=[o.rims,0,.22,.85,0],c.side=c.kind==="disc"||c.kind==="cover"?c.side:[o.rims,0,.3,.85,0],c.hubCol=c.col);let h=s.plate.map(([u,f],p)=>{let m=p?"rear":"front",g=[0,.2].map(y=>r.hit(m,y,u)).filter(Boolean),x=g.map(y=>y.p[2]),v=p?V(f,...x)+.018:N(f,...x)-.018;return[u,v-s.L/2,g[0]?V(-.3,N(.3,g[0].n[1])):0]}),d={id:n,L:s.L,W:s.W,H:s.H,body:r.build(l),shisha:r.shisha,plate:h,wheels:[]};return s.wz.forEach((u,f)=>{let p={...c,...s.wheel[f],q:e},m=s.wx?s.wx[f]:r.at.w(u)+(r.qosh.get(u)||0)-.012-p.w/2;d.wheels.push({x:m,y:p.R,z:u-s.L/2,r:p.R,front:f===0,geo:Bs(p),still:zs(p,f===0)})}),d}var Jp=new Set(Object.keys(ct));var Ol=["position","normal","aC","aP"],ze=n=>Ol.map(t=>n.attributes[t].array);function Bl(n,t){let e=t instanceof Int16Array?32767:127;for(let i=0;i<n.length/3;i+=1)if(!t[i*4]&&!t[i*4+1]&&!t[i*4+2]){let s=(i-i%3)*3,[r,o,a,l,c,h]=[3,4,5,6,7,8].map(f=>n[s+f]-n[s+f%3]),d=[o*h-a*c,a*l-r*h,r*c-o*l],u=Math.hypot(...d);for(let f=0;f<3;f+=1)t[i*4+f]=u>1e-9?Math.round(d[f]/u*e):f===1?e:0}}function en([n,t,e,i]){Bl(n,t);let s=n.length/3,r=new Int32Array(t.buffer),o=r.length/s,a=new Int32Array(e.buffer),l=new Int32Array(i.buffer),c=new Int32Array(s*3),h=new Uint32Array(s),d=1<<Math.ceil(Math.log2(s*2+2)),u=new Int32Array(d).fill(-1),f=[];for(let x=0;x<s*3;x+=1)c[x]=Math.round(n[x]*5e3);for(let x=0;x<s;x+=1){let v=c[x*3],y=c[x*3+1],_=c[x*3+2],b=(Math.imul(v,73856093)^Math.imul(y,19349663)^Math.imul(_,83492791)^Math.imul(r[x*o],2654435)^Math.imul(r[x*o+o-1],40503)^a[x]^Math.imul(l[x],31))>>>0;for(b&=d-1;;){let w=u[b];if(w<0){u[b]=f.length,h[x]=f.length,f.push(x);break}let T=f[w];if(c[T*3]===v&&c[T*3+1]===y&&c[T*3+2]===_&&r[T*o]===r[x*o]&&r[T*o+o-1]===r[x*o+o-1]&&a[T]===a[x]&&l[T]===l[x]){h[x]=w;break}b=b+1&d-1}}let p=f.length,m=new Float32Array(p*3),g=[new Int32Array(p*o),new Int32Array(p),new Int32Array(p)];return f.forEach((x,v)=>{m[v*3]=n[x*3],m[v*3+1]=n[x*3+1],m[v*3+2]=n[x*3+2];for(let y=0;y<o;y+=1)g[0][v*o+y]=r[x*o+y];g[1][v]=a[x],g[2][v]=l[x]}),{p:m,n:new t.constructor(g[0].buffer),c:new Uint8Array(g[1].buffer),a:new Uint8Array(g[2].buffer),i:p<65536?Uint16Array.from(h):h}}function qs(n){let t=[[ze(n.body),1,0,0,0]];for(let o of n.wheels)for(let a of[o.geo,o.still])for(let l of[1,-1])t.push([ze(a),l,l*o.x,o.y,o.z]);let e=t.reduce((o,[a])=>o+a[0].length/3,0),i=new Float32Array(e*3),s=[new t[0][0][1].constructor(e*4),new Uint8Array(e*4),new Uint8Array(e*4)],r=0;for(let[o,a,l,c,h]of t)for(let d=0,u=o[0].length/3;d<u;d+=1,r+=1){let f=a<0&&d%3?d+(d%3===1?1:-1):d;i[r*3]=o[0][f*3]*a+l,i[r*3+1]=o[0][f*3+1]+c,i[r*3+2]=o[0][f*3+2]+h;for(let p=0;p<3;p+=1)for(let m=0;m<4;m+=1)s[p][r*4+m]=o[p+1][f*4+m]*(a<0&&!p&&!m?-1:1)}return[i,...s]}function zl([n,...t],e){let i=n.length/3,s=new Map,r=new Int32Array(i),o=[];for(let h=0;h<i;h+=1){let d=[0,1,2].map(m=>Math.round(n[h*3+m]/e+(m?.5:0))),u=((d[0]+512)*1024+d[1]+512)*1024+d[2]+512,f=s.get(u);f===void 0&&(s.set(u,f=o.length),o.push([0,0,0,0]));let p=o[f];r[h]=f;for(let m=0;m<3;m+=1)p[m]+=n[h*3+m];p[3]+=1}let a=[];for(let h=0;h<i;h+=3)r[h]!==r[h+1]&&r[h+1]!==r[h+2]&&r[h]!==r[h+2]&&a.push(h,h+1,h+2);let l=new Float32Array(a.length*3),c=t.map(h=>new h.constructor(a.length*4));return a.forEach((h,d)=>{let u=o[r[h]];for(let f=0;f<3;f+=1)l[d*3+f]=u[f]/u[3];c.forEach((f,p)=>{for(let m=0;m<4;m+=1)f[d*4+m]=t[p][h*4+m]})}),[l,...c]}onmessage=({data:{n,id:t,style:e,tune:i,q:s,bitta:r}})=>{let o=e?ks({id:t,style:e}):t,a=r?Yi(o,i,s,!1):Yi(o,i,s),l={n,plate:a.plate};if(e){let h=Ws(o);l.o=[h.L,h.W,h.H,h.tepa(0)]}r?l.body=en(s<.2?zl(qs(a),r):qs(a)):(l.body=en(ze(a.body)),a.shisha&&(l.shisha=en(ze(a.shisha))),l.wheels=a.wheels.map(h=>({x:h.x,y:h.y,z:h.z,r:h.r,front:h.front,geo:en(ze(h.geo)),still:en(ze(h.still))})));let c=[l.body,...l.shisha?[l.shisha]:[],...(l.wheels||[]).flatMap(h=>[h.geo,h.still])].flatMap(h=>Object.values(h).map(d=>d.buffer));postMessage(l,c)};})();
