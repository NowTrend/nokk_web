// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: b => !!b,
      AC: Function.prototype.call.bind(DataView.prototype.setUint16),
      AD: x0 => x0.width,
      AE: (o, p) => p in o,
      AF: x0 => x0.key,
      AG: x0 => x0.state,
      AH: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      AI: () => Date.now(),
      AJ: o => o.byteLength,
      AK: (x0,x1) => { x0.height = x1 },
      AL: x0 => x0.imageBitmaps,
      AM: x0 => x0.style,
      AN: x0 => x0.customData,
      AO: x0 => globalThis.firebase_auth.multiFactor(x0),
      AP: () => globalThis.firebase_core.SDK_VERSION,
      AQ: x0 => x0.assetManifest,
      B: s => printToConsole(s),
      BB: () => globalThis.document,
      BC: Function.prototype.call.bind(DataView.prototype.setUint8),
      BD: x0 => x0.screen,
      BE: (x0,x1) => { x0.textContent = x1 },
      BF: x0 => x0.identifier,
      BG: x0 => x0.state,
      BH: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      BI: (x0,x1,x2) => x0.insertBefore(x1,x2),
      BJ: (a, i) => a.splice(i, 1)[0],
      BK: (x0,x1) => { x0.width = x1 },
      BL: (x0,x1) => { x0.height = x1 },
      BM: (x0,x1) => { x0.href = x1 },
      BN: x0 => x0.message,
      BO: x0 => x0.toJSON(),
      BP: (x0,x1) => x0.debug(x1),
      BQ: x0 => x0.buildConfig,
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CC: Function.prototype.call.bind(DataView.prototype.setInt8),
      CD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      CE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CF: x0 => x0.touches,
      CG: (x0,x1) => x0.go(x1),
      CH: (x0,x1) => x0.dispatchEvent(x1),
      CI: x0 => x0.id,
      CJ: () => new XMLHttpRequest(),
      CK: x0 => x0.style,
      CL: (x0,x1) => { x0.width = x1 },
      CM: (x0,x1) => ({files: x0,text: x1}),
      CN: x0 => x0.code,
      CO: x0 => x0.user,
      CP: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      CQ: x0 => x0.length,
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => x0.focus(x1),
      DC: Function.prototype.call.bind(DataView.prototype.getInt8),
      DD: x0 => x0.tabIndex,
      DE: x0 => x0.matches,
      DF: x0 => x0.pressure,
      DG: x0 => x0.hash,
      DH: (x0,x1) => x0.createEvent(x1),
      DI: x0 => x0.offsetHeight,
      DJ: (x0,x1) => { x0.responseType = x1 },
      DK: (x0,x1) => { x0.src = x1 },
      DL: x0 => x0.convertToBlob(),
      DM: x0 => ({files: x0}),
      DN: x0 => x0.idToken,
      DO: x0 => globalThis.firebase_auth.OAuthProvider.credentialFromResult(x0),
      DP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      DQ: x0 => x0.getReader(),
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: () => ({}),
      EC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      ED: (x0,x1) => x0.contains(x1),
      EE: (x0,x1) => x0.matchMedia(x1),
      EF: x0 => x0.tiltY,
      EG: x0 => x0.location,
      EH: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      EI: x0 => x0.offsetWidth,
      EJ: x0 => x0.hostname,
      EK: () => globalThis.document,
      EL: (x0,x1,x2) => new ImageData(x0,x1,x2),
      EM: x0 => ({text: x0}),
      EN: x0 => x0.secret,
      EO: x0 => x0.username,
      EP: (x0,x1) => ({createScript: x0,createScriptURL: x1}),
      EQ: x0 => x0.value,
      F: () => new Error().stack,
      FB: (o, p, v) => o[p] = v,
      FC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      FD: x0 => x0.activeElement,
      FE: x0 => x0.matches,
      FF: x0 => x0.tiltX,
      FG: x0 => x0.search,
      FH: x0 => x0.readText(),
      FI: x0 => x0.stopPropagation(),
      FJ: x0 => x0.port,
      FK: x0 => x0.src,
      FL: (x0,x1) => x0.getContext(x1),
      FM: () => ({}),
      FN: x0 => x0.accessToken,
      FO: x0 => x0.providerId,
      FP: (x0,x1,x2) => x0.createPolicy(x1,x2),
      FQ: x0 => x0.done,
      G: s => JSON.stringify(s),
      GB: () => [],
      GC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      GD: x0 => x0.parentNode,
      GE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      GF: x0 => x0.pointerType,
      GG: x0 => x0.pathname,
      GH: x0 => x0.clipboard,
      GI: x0 => x0.disabled,
      GJ: x0 => x0.protocol,
      GK: x0 => x0.decode(),
      GL: (x0,x1) => new OffscreenCanvas(x0,x1),
      GM: (x0,x1,x2) => new File(x0,x1,x2),
      GN: x0 => x0.signInMethod,
      GO: x0 => x0.profile,
      GP: (x0,x1) => x0.createScriptURL(x1),
      GQ: x0 => x0.read(),
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (a, i) => a.push(i),
      HC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      HD: x0 => x0.tagName,
      HE: f => f.dartFunction,
      HF: x0 => x0.pointerId,
      HG: (x0,x1) => x0.querySelectorAll(x1),
      HH: (x0,x1) => x0.writeText(x1),
      HI: (x0,x1) => { x0.min = x1 },
      HJ: x0 => x0.location,
      HK: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      HL: x0 => x0.allocationSize(),
      HM: (x0,x1) => { x0.type = x1 },
      HN: x0 => x0.providerId,
      HO: x0 => x0.isNewUser,
      HP: (x0,x1,x2) => x0.createScript(x1,x2),
      HQ: x0 => x0.body,
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Int8Array(x0),
      IC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.target,
      IE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      IF: x0 => x0.getCoalescedEvents(),
      IG: (x0,x1) => x0.requestAnimationFrame(x1),
      IH: x0 => x0.unlock(),
      II: (x0,x1) => { x0.max = x1 },
      IJ: () => globalThis.window,
      IK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      IL: (x0,x1) => x0.copyTo(x1),
      IM: x0 => x0.userAgent,
      IN: x0 => x0.message,
      IO: x0 => globalThis.firebase_auth.getAdditionalUserInfo(x0),
      IP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      IQ: x0 => x0.assetBase,
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      JD: x0 => x0.clientY,
      JE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      JF: s => s.trimLeft(),
      JG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      JH: (x0,x1) => x0.lock(x1),
      JI: (x0,x1) => { x0.disabled = x1 },
      JJ: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      JK: (x0,x1,x2) => x0.addEventListener(x1,x2),
      JL: (x0,x1) => { x0.height = x1 },
      JM: () => globalThis.AppleID.auth.signIn(),
      JN: x0 => x0.code,
      JO: (x0,x1,x2) => globalThis.firebase_auth.createUserWithEmailAndPassword(x0,x1,x2),
      JP: (o, p) => delete o[p],
      JQ: x0 => x0.loader,
      K: o => o,
      KB: x0 => new Uint8Array(x0),
      KC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      KD: x0 => x0.clientX,
      KE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      KF: s => s.toUpperCase(),
      KG: x0 => x0.now(),
      KH: x0 => x0.orientation,
      KI: (x0,x1) => { x0.scrollLeft = x1 },
      KJ: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      KK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      KL: (x0,x1) => { x0.width = x1 },
      KM: x0 => x0.error,
      KN: x0 => x0.name,
      KO: (x0,x1,x2) => globalThis.firebase_auth.signInWithEmailAndPassword(x0,x1,x2),
      KP: (x0,x1) => { x0.text = x1 },
      KQ: () => globalThis._flutter,
      L: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      LB: x0 => new Uint8ClampedArray(x0),
      LC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      LD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      LE: (o, i) => o[i],
      LF: x0 => x0.pop(),
      LG: x0 => x0.performance,
      LH: (x0,x1) => x0.querySelector(x1),
      LI: (x0,x1) => { x0.spellcheck = x1 },
      LJ: (x0,x1) => x0.send(x1),
      LK: x0 => x0.send(),
      LL: (x0,x1) => x0.toDataURL(x1),
      LM: x0 => x0.lastName,
      LN: (x0,x1,x2) => globalThis.firebase_auth.sendPasswordResetEmail(x0,x1,x2),
      LO: (x0,x1) => globalThis.firebase_auth.signInWithCredential(x0,x1),
      LP: (x0,x1) => { x0.text = x1 },
      M: x0 => x0.index,
      MB: x0 => new Int16Array(x0),
      MC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      MD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      ME: o => o.length,
      MF: x0 => x0.flags,
      MG: (d, digits) => d.toFixed(digits),
      MH: (x0,x1) => { x0.title = x1 },
      MI: (x0,x1) => { x0.disabled = x1 },
      MJ: x0 => x0.abort(),
      MK: x0 => x0.close(),
      ML: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      MM: x0 => x0.firstName,
      MN: (x0,x1,x2) => ({errorMap: x0,persistence: x1,popupRedirectResolver: x2}),
      MO: (x0,x1) => globalThis.firebase_auth.signInWithPopup(x0,x1),
      MP: x0 => x0.trustedTypes,
      N: o => String(o),
      NB: x0 => new Uint16Array(x0),
      NC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      ND: (x0,x1) => x0.closest(x1),
      NE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      NF: (a, s) => a.join(s),
      NG: x0 => x0.maxHeight,
      NH: (x0,x1) => x0.vibrate(x1),
      NI: (x0,x1) => x0.querySelectorAll(x1),
      NJ: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      NK: x0 => x0.height,
      NL: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      NM: x0 => x0.name,
      NN: (x0,x1) => globalThis.firebase_auth.initializeAuth(x0,x1),
      NO: x0 => x0.signOut(),
      NP: () => globalThis.console,
      O: o => o === undefined,
      OB: x0 => new Int32Array(x0),
      OC: (x0,x1) => x0.querySelector(x1),
      OD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      OE: x0 => x0.language,
      OF: (x0,x1) => x0.error(x1),
      OG: x0 => x0.maxWidth,
      OH: x0 => x0.arrayBuffer(),
      OI: (x0,x1,x2) => x0.insertAdjacentHTML(x1,x2),
      OJ: (x0,x1) => { x0.withCredentials = x1 },
      OK: x0 => x0.width,
      OL: (x0,x1) => x0.getContext(x1),
      OM: x0 => x0.email,
      ON: () => globalThis.firebase_auth.browserPopupRedirectResolver,
      OO: x0 => x0.call(),
      OP: x0 => x0.trustedTypes,
      P: (x0,x1) => x0.exec(x1),
      PB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      PC: (x0,x1) => x0.item(x1),
      PD: (handle) => clearTimeout(handle),
      PE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      PF: () => globalThis.console,
      PG: x0 => x0.minHeight,
      PH: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      PI: (x0,x1) => x0.removeChild(x1),
      PJ: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      PK: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      PL: x0 => x0.format,
      PM: x0 => x0.user,
      PN: () => globalThis.firebase_auth.debugErrorMap,
      PO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PP: (x0,x1) => { x0.crossOrigin = x1 },
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: x0 => new Uint32Array(x0),
      QC: x0 => x0.length,
      QD: x0 => x0.maxTouchPoints,
      QE: () => globalThis.window.FinalizationRegistry,
      QF: s => s.trimRight(),
      QG: x0 => x0.minWidth,
      QH: x0 => x0.status,
      QI: (x0,x1) => x0.item(x1),
      QJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QK: (x0,x1) => x0.createImageBitmap(x1),
      QL: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      QM: x0 => x0.state,
      QN: () => globalThis.firebase_auth.browserSessionPersistence,
      QO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QP: (o, t) => typeof o === t,
      R: o => o,
      RB: x0 => new Float32Array(x0),
      RC: (x0,x1) => x0.querySelectorAll(x1),
      RD: x0 => x0.platform,
      RE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RF: x0 => x0.blur(),
      RG: (x0,x1) => x0.removeProperty(x1),
      RH: (x0,x1) => x0.fetch(x1),
      RI: x0 => x0.length,
      RJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RK: x0 => new Blob(x0),
      RL: x0 => x0.data,
      RM: x0 => x0.id_token,
      RN: () => globalThis.firebase_auth.browserLocalPersistence,
      RO: (x0,x1,x2) => x0.onIdTokenChanged(x1,x2),
      RP: (o) => Array.isArray(o) || o instanceof Array,
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      SC: (x0,x1) => x0.getAttribute(x1),
      SD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      SE: x0 => new window.FinalizationRegistry(x0),
      SF: x0 => x0.button,
      SG: (x0,x1) => x0.add(x1),
      SH: x0 => x0.content,
      SI: x0 => x0.body,
      SJ: (x0,x1) => x0.getResponseHeader(x1),
      SK: x0 => x0.close(),
      SL: x0 => x0.canvasKitMaximumSurfaces,
      SM: x0 => x0.code,
      SN: () => globalThis.firebase_auth.indexedDBLocalPersistence,
      SO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      SP: x0 => x0.maxTouchPoints,
      T: o => o instanceof RegExp,
      TB: x0 => new Float64Array(x0),
      TC: x0 => x0.remove(),
      TD: Date.now,
      TE: (x0,x1) => x0.unregister(x1),
      TF: (x0,x1) => x0.prepend(x1),
      TG: x0 => x0.data,
      TH: x0 => x0.document,
      TI: () => globalThis.document,
      TJ: x0 => x0.responseText,
      TK: x0 => x0.naturalHeight,
      TL: x0 => x0.nextSibling,
      TM: x0 => x0.authorization,
      TN: (x0,x1) => globalThis.firebase_auth.linkWithCredential(x0,x1),
      TO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      TP: x0 => x0.hardwareConcurrency,
      U: (string, times) => string.repeat(times),
      UB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      UC: (x0,x1) => x0.appendChild(x1),
      UD: (x0,x1) => x0.contains(x1),
      UE: x0 => x0.preventDefault(),
      UF: x0 => x0.parentElement,
      UG: (x0,x1) => x0.removeAttribute(x1),
      UH: x0 => x0.debugSkipFontRetryDelay,
      UI: x0 => x0.head,
      UJ: x0 => x0.status,
      UK: x0 => x0.naturalWidth,
      UL: (x0,x1) => x0.debug(x1),
      UM: (x0,x1) => x0.getItem(x1),
      UN: (x0,x1,x2) => ({accessToken: x0,idToken: x1,rawNonce: x2}),
      UO: (x0,x1,x2) => x0.onAuthStateChanged(x1,x2),
      UP: x0 => x0.vendorSub,
      V: o => o,
      VB: x0 => new ArrayBuffer(x0),
      VC: (x0,x1) => x0.append(x1),
      VD: (decoder, codeUnits) => decoder.decode(codeUnits),
      VE: x0 => x0.parent,
      VF: x0 => x0.innerHeight,
      VG: (x0,x1) => { x0.value = x1 },
      VH: x0 => new Uint8Array(x0),
      VI: () => new AbortController(),
      VJ: x0 => x0.readyState,
      VK: (x0,x1) => { x0.src = x1 },
      VL: x0 => x0.baseURI,
      VM: x0 => x0.localStorage,
      VN: (x0,x1) => x0.credential(x1),
      VO: x0 => x0.currentUser,
      VP: x0 => x0.productSub,
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      WC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      WD: () => new TextDecoder("utf-8", {fatal: true}),
      WE: x0 => x0.timeStamp,
      WF: x0 => x0.innerWidth,
      WG: (x0,x1) => { x0.value = x1 },
      WH: (x0,x1,x2) => x0.set(x1,x2),
      WI: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      WJ: (x0,x1) => { x0.timeout = x1 },
      WK: x0 => x0.displayHeight,
      WL: x0 => x0.hostElement,
      WM: (x0,x1) => x0.key(x1),
      WN: x0 => new firebase_auth.OAuthProvider(x0),
      WO: x0 => x0.tenantId,
      WP: x0 => x0.product,
      X: x0 => x0.dotAll,
      XB: (x0,x1,x2) => new DataView(x0,x1,x2),
      XC: x0 => x0.style,
      XD: () => new TextDecoder("utf-8", {fatal: false}),
      XE: (x0,x1) => x0.hasAttribute(x1),
      XF: x0 => x0.height,
      XG: x0 => x0.value,
      XH: x0 => x0.buffer,
      XI: (x0,x1) => globalThis.fetch(x0,x1),
      XJ: x0 => new WebSocket(x0),
      XK: x0 => x0.displayWidth,
      XL: x0 => x0.location,
      XM: x0 => x0.length,
      XN: (x0,x1) => globalThis.firebase_auth.EmailAuthProvider.credential(x0,x1),
      XO: x0 => globalThis.firebase_auth.signInAnonymously(x0),
      XP: x0 => x0.platform,
      Y: x0 => x0.unicode,
      YB: (o, p) => o[p],
      YC: x0 => x0.debugShowSemanticsNodes,
      YD: (a, i, v) => a[i] = v,
      YE: x0 => x0.type,
      YF: x0 => x0.width,
      YG: x0 => x0.selectionDirection,
      YH: x0 => x0.wasmMemory,
      YI: (x0,x1) => x0.get(x1),
      YJ: (x0,x1) => new WebSocket(x0,x1),
      YK: x0 => x0.duration,
      YL: (x0,x1) => x0.getModifierState(x1),
      YM: (x0,x1) => x0.removeItem(x1),
      YN: (x0,x1) => ({displayName: x0,photoURL: x1}),
      YO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      YP: x0 => x0.languages,
      Z: x0 => x0.ignoreCase,
      ZB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      ZC: (x0,x1) => x0.warn(x1),
      ZD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      ZE: (x0,x1) => x0.getModifierState(x1),
      ZF: x0 => x0.clientHeight,
      ZG: x0 => x0.selectionStart,
      ZH: () => globalThis.window._flutter_skwasmInstance,
      ZI: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      ZJ: x0 => x0.data,
      ZK: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      ZL: x0 => x0.metaKey,
      ZM: (x0,x1,x2) => x0.setItem(x1,x2),
      ZN: x0 => ({displayName: x0}),
      ZO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZP: x0 => x0.language,
      a: x0 => x0.multiline,
      aB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      aC: x0 => x0.console,
      aD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      aE: x0 => x0.buttons,
      aF: x0 => x0.clientWidth,
      aG: x0 => x0.selectionEnd,
      aH: x0 => x0.fontFallbackBaseUrl,
      aI: (x0,x1) => x0.forEach(x1),
      aJ: (x0,x1) => { x0.binaryType = x1 },
      aK: (x0,x1) => x0.decode(x1),
      aL: x0 => x0.altKey,
      aM: x0 => x0.baseURI,
      aN: x0 => ({photoURL: x0}),
      aO: x0 => x0.token,
      aP: x0 => x0.deviceMemory,
      b: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      bB: o => o.byteOffset,
      bC: () => globalThis.window,
      bD: (s) => +s,
      bE: x0 => x0.ctrlKey,
      bF: x0 => x0.isConnected,
      bG: x0 => x0.value,
      bH: (x0,x1,x2) => x0.slice(x1,x2),
      bI: x0 => x0.name,
      bJ: x0 => x0.binaryType,
      bK: x0 => x0.image,
      bL: x0 => x0.ctrlKey,
      bM: x0 => x0.document,
      bN: () => ({}),
      bO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      bP: x0 => x0.appVersion,
      c: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      cB: o => o.buffer,
      cC: (o, c) => o instanceof c,
      cD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      cE: x0 => x0.getBoundingClientRect(),
      cF: x0 => x0.head,
      cG: x0 => x0.selectionDirection,
      cH: (x0,x1) => x0.decode(x1),
      cI: x0 => x0.statusText,
      cJ: x0 => x0.close(),
      cK: x0 => x0.close(),
      cL: x0 => x0.isComposing,
      cM: (x0,x1) => { x0.fetchTimeoutMillis = x1 },
      cN: x0 => x0.reload(),
      cO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      cP: x0 => x0.appName,
      d: (x0,x1) => x0.didCreateEngineInitializer(x1),
      dB: Function.prototype.call.bind(DataView.prototype.getUint8),
      dC: (x0,x1) => x0[x1],
      dD: s => s.trim(),
      dE: x0 => x0.y,
      dF: (x0,x1) => { x0.content = x1 },
      dG: x0 => x0.selectionStart,
      dH: (x0,x1) => x0.adoptText(x1),
      dI: x0 => x0.url,
      dJ: (x0,x1) => x0.send(x1),
      dK: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      dL: x0 => x0.code,
      dM: (x0,x1) => { x0.minimumFetchIntervalMillis = x1 },
      dN: (x0,x1) => globalThis.firebase_auth.updateProfile(x0,x1),
      dO: (x0,x1,x2) => globalThis.firebase_app_check.onTokenChanged(x0,x1,x2),
      dP: x0 => x0.appCodeName,
      e: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eB: (b, o) => new DataView(b, o),
      eC: x0 => x0.length,
      eD: x0 => x0.classList,
      eE: x0 => x0.x,
      eF: (x0,x1) => { x0.name = x1 },
      eG: x0 => x0.selectionEnd,
      eH: x0 => x0.first(),
      eI: x0 => x0.status,
      eJ: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      eK: x0 => new window.ImageDecoder(x0),
      eL: x0 => x0.repeat,
      eM: x0 => x0.settings,
      eN: (x0,x1) => globalThis.firebase_auth.linkWithPopup(x0,x1),
      eO: x0 => new firebase_app_check.ReCaptchaV3Provider(x0),
      eP: (x0,x1) => { x0.src = x1 },
      f: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      fB: (b, o, l) => new DataView(b, o, l),
      fC: (string, token) => string.split(token),
      fD: x0 => x0.relatedTarget,
      fE: x0 => x0.top,
      fF: (x0,x1) => x0.removeChild(x1),
      fG: (x0,x1) => { x0.name = x1 },
      fH: x0 => x0.next(),
      fI: x0 => x0.getReader(),
      fJ: (a, s, e) => a.slice(s, e),
      fK: x0 => x0.name,
      fL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fM: x0 => globalThis.firebase_remote_config.getRemoteConfig(x0),
      fN: (x0,x1) => x0.setCustomParameters(x1),
      fO: x0 => new firebase_app_check.ReCaptchaEnterpriseProvider(x0),
      fP: (x0,x1) => { x0.currentTime = x1 },
      g: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      gB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      gC: o => o instanceof Array,
      gD: x0 => x0.hasFocus(),
      gE: x0 => x0.left,
      gF: x0 => x0.firstChild,
      gG: (x0,x1) => { x0.placeholder = x1 },
      gH: x0 => x0.current(),
      gI: x0 => x0.read(),
      gJ: x0 => globalThis.Object.keys(x0),
      gK: x0 => x0.repetitionCount,
      gL: x0 => globalThis.Wakelock.toggle(x0),
      gM: x0 => globalThis.firebase_core.getApp(x0),
      gN: (x0,x1) => x0.addScope(x1),
      gO: x0 => ({provider: x0}),
      gP: x0 => x0.pause(),
      h: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      hC: (a, i) => a[i],
      hD: x0 => x0.shiftKey,
      hE: x0 => x0.scrollTop,
      hF: x0 => x0.viewConstraints,
      hG: (x0,x1) => { x0.autocomplete = x1 },
      hH: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      hI: x0 => x0.value,
      hJ: x0 => x0.size,
      hK: x0 => x0.frameCount,
      hL: (x0,x1) => x0.appendChild(x1),
      hM: () => globalThis.firebase_core.getApp(),
      hN: () => new firebase_auth.GoogleAuthProvider(),
      hO: (x0,x1) => globalThis.firebase_app_check.initializeAppCheck(x0,x1),
      hP: x0 => x0.currentTime,
      i: x0 => new Promise(x0),
      iB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      iC: a => a.length,
      iD: x0 => x0.body,
      iE: x0 => x0.offsetTop,
      iF: x0 => x0.hostElement,
      iG: (x0,x1) => { x0.type = x1 },
      iH: x0 => x0.v8BreakIterator,
      iI: x0 => x0.done,
      iJ: x0 => x0.send(),
      iK: x0 => x0.selectedTrack,
      iL: x0 => x0.id,
      iM: x0 => x0.name,
      iN: (x0,x1) => globalThis.firebase_auth.reauthenticateWithCredential(x0,x1),
      iO: (o, p, v) => o[p] = v,
      iP: (x0,x1) => { x0.loop = x1 },
      j: (x0,x1,x2) => x0.call(x1,x2),
      jB: (t, s) => t.set(s),
      jC: (x0,x1) => x0.test(x1),
      jD: x0 => x0.visibilityState,
      jE: x0 => x0.scrollLeft,
      jF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jG: (x0,x1) => { x0.name = x1 },
      jH: () => globalThis.Intl,
      jI: x0 => x0.cancel(),
      jJ: x0 => x0.type,
      jK: x0 => x0.completed,
      jL: (x0,x1) => x0.createElement(x1),
      jM: (x0,x1) => { x0.defaultConfig = x1 },
      jN: (x0,x1) => globalThis.firebase_auth.reauthenticateWithPopup(x0,x1),
      jO: (x0,x1) => globalThis.firebase_app_check.getToken(x0,x1),
      jP: x0 => x0.play(),
      k: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      kB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      kC: x0 => x0.userAgent,
      kD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      kE: x0 => x0.offsetLeft,
      kF: x0 => ({runApp: x0}),
      kG: (x0,x1) => { x0.placeholder = x1 },
      kH: (x0,x1) => x0.segment(x1),
      kI: x0 => x0.body,
      kJ: x0 => x0.response,
      kK: x0 => x0.ready,
      kL: (x0,x1) => { x0.id = x1 },
      kM: (x0,x1) => globalThis.firebase_remote_config.getBoolean(x0,x1),
      kN: x0 => x0.delete(),
      kO: (x0,x1) => globalThis.firebase_analytics.setAnalyticsCollectionEnabled(x0,x1),
      kP: () => new AudioContext(),
      l: x0 => new Array(x0),
      lB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      lC: x0 => x0.navigator,
      lD: x0 => x0.disconnect(),
      lE: x0 => x0.offsetParent,
      lF: x0 => new Error(x0),
      lG: (x0,x1) => { x0.scrollTop = x1 },
      lH: x0 => x0.index,
      lI: x0 => x0.headers,
      lJ: x0 => x0.vendor,
      lK: x0 => x0.tracks,
      lL: (x0,x1) => { x0.src = x1 },
      lM: x0 => globalThis.firebase_remote_config.fetchAndActivate(x0),
      lN: (x0,x1) => x0.getIdToken(x1),
      lO: (x0,x1) => globalThis.firebase_analytics.initializeAnalytics(x0,x1),
      lP: (x0,x1) => x0.createMediaElementSource(x1),
      m: o => [o],
      mB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      mC: Function.prototype.call.bind(String.prototype.toLowerCase),
      mD: x0 => new Intl.Locale(x0),
      mE: x0 => x0.offsetY,
      mF: (x0,x1,x2,x3) => x0.recordError(x1,x2,x3),
      mG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      mH: x0 => x0.next(),
      mI: x0 => x0.signal,
      mJ: x0 => x0.navigator,
      mK: () => globalThis.window.ImageDecoder,
      mL: (x0,x1) => { x0.async = x1 },
      mM: (x0,x1,x2) => globalThis.firebase_core.registerVersion(x0,x1,x2),
      mN: x0 => x0.providerId,
      mO: (x0,x1,x2) => globalThis.firebase_analytics.setUserProperties(x0,x1,x2),
      mP: x0 => x0.createStereoPanner(),
      n: (o0, o1) => [o0, o1],
      nB: Function.prototype.call.bind(DataView.prototype.getUint32),
      nC: Object.is,
      nD: x0 => x0.region,
      nE: x0 => x0.offsetX,
      nF: (x0,x1) => { x0.stack = x1 },
      nG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      nH: x0 => x0.value,
      nI: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      nJ: () => new FileReader(),
      nK: x0 => x0.status,
      nL: (x0,x1) => { x0.charset = x1 },
      nM: x0 => x0.sessionStorage,
      nN: x0 => x0.uid,
      nO: (x0,x1,x2,x3) => globalThis.firebase_analytics.logEvent(x0,x1,x2,x3),
      nP: (x0,x1) => x0.connect(x1),
      o: (o0, o1, o2) => [o0, o1, o2],
      oB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      oC: x0 => x0.vendor,
      oD: x0 => x0.script,
      oE: (o, p, r) => o.replace(p, () => r),
      oF: (x0,x1) => { x0.name = x1 },
      oG: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      oH: x0 => x0.done,
      oI: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      oJ: (x0,x1) => x0.readAsArrayBuffer(x1),
      oK: x0 => x0.response,
      oL: (x0,x1) => { x0.type = x1 },
      oM: x0 => globalThis.firebase_auth.OAuthProvider.credentialFromError(x0),
      oN: x0 => x0.providerData,
      oO: x0 => x0.measurementId,
      oP: x0 => x0.load(),
      p: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      pB: Function.prototype.call.bind(DataView.prototype.getInt32),
      pC: (x0,x1) => x0.createTextNode(x1),
      pD: x0 => x0.language,
      pE: (o, p, r) => o.replaceAll(p, () => r),
      pF: () => Date.now(),
      pG: x0 => x0.keyCode,
      pH: (o, m, a) => o[m].apply(o, a),
      pI: (o, p) => p in o,
      pJ: x0 => x0.result,
      pK: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      pL: (x0,x1) => x0.querySelector(x1),
      pM: x0 => x0.session,
      pN: x0 => x0.tenantId,
      pO: x0 => x0.appId,
      pP: x0 => x0.destination,
      q: (x0,x1,x2) => { x0[x1] = x2 },
      qB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      qC: (x0,x1) => { x0.id = x1 },
      qD: x0 => x0.languages,
      qE: x0 => x0.deltaMode,
      qF: () => typeof dartUseDateNowForTicks !== "undefined",
      qG: (x0,x1) => x0.scrollIntoView(x1),
      qH: x0 => x0.iterator,
      qI: x0 => x0.groups,
      qJ: (x0,x1) => x0.getRandomValues(x1),
      qK: (x0,x1) => { x0.responseType = x1 },
      qL: (x0,x1) => x0.canShare(x1),
      qM: x0 => x0.phoneNumber,
      qN: x0 => x0.refreshToken,
      qO: x0 => x0.messagingSenderId,
      qP: x0 => x0.code,
      r: (o, p) => o[p],
      rB: o => o instanceof Uint16Array,
      rC: (x0,x1) => { x0.nonce = x1 },
      rD: (x0,x1) => x0.observe(x1),
      rE: x0 => x0.deltaY,
      rF: () => 1000 * performance.now(),
      rG: x0 => x0.multiViewEnabled,
      rH: () => globalThis.Symbol,
      rI: (a, i) => a.splice(i, 1),
      rJ: () => globalThis.crypto,
      rK: () => new XMLHttpRequest(),
      rL: (x0,x1) => x0.share(x1),
      rM: x0 => x0.uid,
      rN: x0 => x0.photoURL,
      rO: x0 => x0.authDomain,
      rP: x0 => x0.message,
      s: () => globalThis,
      sB: Function.prototype.call.bind(DataView.prototype.getUint16),
      sC: x0 => x0.nonce,
      sD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      sE: x0 => x0.deltaX,
      sF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      sG: (x0,x1) => x0.replaceWith(x1),
      sH: (x0,x1) => new Intl.Segmenter(x0,x1),
      sI: a => a.pop(),
      sJ: l => new DataView(new ArrayBuffer(l)),
      sK: x0 => globalThis.URL.createObjectURL(x0),
      sL: x0 => x0.message,
      sM: x0 => x0.enrollmentTime,
      sN: x0 => x0.phoneNumber,
      sO: x0 => x0.projectId,
      sP: x0 => x0.error,
      t: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tB: o => o instanceof Int16Array,
      tC: () => globalThis.window.flutterConfiguration,
      tD: x0 => new ResizeObserver(x0),
      tE: x0 => x0.wheelDeltaY,
      tF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      tG: (x0,x1) => { x0.className = x1 },
      tH: x0 => x0.Segmenter,
      tI: x0 => x0.getApp(),
      tJ: x0 => x0.abort(),
      tK: x0 => ({type: x0}),
      tL: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      tM: x0 => x0.factorId,
      tN: x0 => x0.lastSignInTime,
      tO: (x0,x1,x2,x3,x4,x5,x6,x7) => ({apiKey: x0,authDomain: x1,databaseURL: x2,projectId: x3,storageBucket: x4,messagingSenderId: x5,measurementId: x6,appId: x7}),
      tP: x0 => x0.duration,
      u: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uB: Function.prototype.call.bind(DataView.prototype.getInt16),
      uC: (x0,x1) => x0.attachShadow(x1),
      uD: (x0,x1) => x0.getPropertyValue(x1),
      uE: x0 => x0.wheelDeltaX,
      uF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      uG: (x0,x1) => { x0.tabIndex = x1 },
      uH: () => new TextDecoder(),
      uI: (x0,x1,x2) => x0.getCrashlytics(x1,x2),
      uJ: (a, l) => a.length = l,
      uK: (x0,x1) => new Blob(x0,x1),
      uL: x0 => x0.click(),
      uM: x0 => x0.displayName,
      uN: x0 => x0.creationTime,
      uO: (x0,x1) => globalThis.firebase_core.initializeApp(x0,x1),
      uP: (x0,x1) => { x0.playbackRate = x1 },
      v: (x0,x1) => ({addView: x0,removeView: x1}),
      vB: o => o instanceof Uint8ClampedArray,
      vC: (x0,x1) => x0.createElement(x1),
      vD: x0 => globalThis.parseFloat(x0),
      vE: x0 => x0.bottom,
      vF: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      vG: (x0,x1) => { x0.action = x1 },
      vH: (map, o, v) => map.set(o, v),
      vI: (m) => import(m),
      vJ: (a, s, e) => a.splice(s, e),
      vK: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      vL: x0 => x0.remove(),
      vM: x0 => x0.hints,
      vN: x0 => x0.metadata,
      vO: x0 => globalThis.firebase_core.initializeApp(x0),
      vP: (x0,x1) => { x0.volume = x1 },
      w: (l, r) => l === r,
      wB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      wC: x0 => x0.scale,
      wD: (x0,x1) => x0.getComputedStyle(x1),
      wE: x0 => x0.right,
      wF: x0 => x0.history,
      wG: (x0,x1) => { x0.method = x1 },
      wH: (map, o) => map.get(o),
      wI: x0 => x0.SDK_VERSION,
      wJ: x0 => x0.naturalHeight,
      wK: x0 => x0.arrayBuffer(),
      wL: (o, a) => o + a,
      wM: x0 => x0.tenantId,
      wN: x0 => x0.isAnonymous,
      wO: x0 => x0.storageBucket,
      wP: (x0,x1) => { x0.crossOrigin = x1 },
      x: x0 => x0.random(),
      xB: Function.prototype.call.bind(DataView.prototype.setInt32),
      xC: x0 => x0.visualViewport,
      xD: x0 => x0.documentElement,
      xE: x0 => x0.clientY,
      xF: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      xG: (x0,x1) => { x0.noValidate = x1 },
      xH: () => new WeakMap(),
      xI: x0 => new WeakRef(x0),
      xJ: x0 => x0.naturalWidth,
      xK: (x0,x1) => x0.transferFromImageBitmap(x1),
      xL: x0 => x0.children,
      xM: x0 => x0.phoneNumber,
      xN: x0 => x0.emailVerified,
      xO: x0 => x0.databaseURL,
      xP: (x0,x1) => { x0.preload = x1 },
      y: () => globalThis.Math,
      yB: Function.prototype.call.bind(DataView.prototype.setUint32),
      yC: x0 => x0.devicePixelRatio,
      yD: x0 => x0.computedStyleMap(),
      yE: x0 => x0.clientX,
      yF: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      yG: x0 => x0.click(),
      yH: (handle) => clearInterval(handle),
      yI: x0 => x0.deref(),
      yJ: (x0,x1) => x0.createElement(x1),
      yK: x0 => x0.rasterEndMilliseconds,
      yL: (x0,x1) => { x0.download = x1 },
      yM: x0 => x0.email,
      yN: x0 => x0.email,
      yO: x0 => x0.apiKey,
      yP: x0 => x0.extraAssets,
      z: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      zB: Function.prototype.call.bind(DataView.prototype.setInt16),
      zC: x0 => x0.height,
      zD: (x0,x1) => x0.get(x1),
      zE: x0 => x0.changedTouches,
      zF: o => Object.keys(o),
      zG: (x0,x1) => x0.getElementsByClassName(x1),
      zH: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      zI: () => globalThis.WeakRef,
      zJ: (x0,x1) => { x0.pointerEvents = x1 },
      zK: x0 => x0.rasterStartMilliseconds,
      zL: (x0,x1) => { x0.display = x1 },
      zM: (x0,x1) => globalThis.firebase_auth.getMultiFactorResolver(x0,x1),
      zN: x0 => x0.displayName,
      zO: x0 => x0.options,
      zP: x0 => x0.fontManifest,

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
