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
      AG: (x0,x1) => x0.querySelectorAll(x1),
      AH: (x0,x1) => x0.writeText(x1),
      AI: x0 => x0.offsetWidth,
      AJ: () => globalThis.window,
      AK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      AL: (x0,x1) => x0.copyTo(x1),
      AM: x0 => x0.userAgent,
      AN: x0 => x0.message,
      AO: x0 => globalThis.firebase_auth.getAdditionalUserInfo(x0),
      AP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      AQ: x0 => x0.assetBase,
      B: s => printToConsole(s),
      BB: () => globalThis.document,
      BC: Function.prototype.call.bind(DataView.prototype.setUint8),
      BD: x0 => x0.screen,
      BE: (x0,x1) => { x0.textContent = x1 },
      BF: x0 => x0.identifier,
      BG: (x0,x1) => x0.requestAnimationFrame(x1),
      BH: x0 => x0.unlock(),
      BI: x0 => x0.stopPropagation(),
      BJ: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      BK: (x0,x1,x2) => x0.addEventListener(x1,x2),
      BL: (x0,x1) => { x0.height = x1 },
      BM: () => globalThis.AppleID.auth.signIn(),
      BN: x0 => x0.code,
      BO: (x0,x1,x2) => globalThis.firebase_auth.createUserWithEmailAndPassword(x0,x1,x2),
      BP: (o, p) => delete o[p],
      BQ: x0 => x0.loader,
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
      CG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CH: (x0,x1) => x0.lock(x1),
      CI: x0 => x0.disabled,
      CJ: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      CK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CL: (x0,x1) => { x0.width = x1 },
      CM: x0 => x0.error,
      CN: x0 => x0.name,
      CO: (x0,x1,x2) => globalThis.firebase_auth.signInWithEmailAndPassword(x0,x1,x2),
      CP: (x0,x1) => { x0.text = x1 },
      CQ: () => globalThis._flutter,
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => x0.focus(x1),
      DC: Function.prototype.call.bind(DataView.prototype.getInt8),
      DD: x0 => x0.tabIndex,
      DE: x0 => x0.matches,
      DF: x0 => x0.pressure,
      DG: x0 => x0.now(),
      DH: x0 => x0.orientation,
      DI: (x0,x1) => { x0.min = x1 },
      DJ: (x0,x1) => x0.send(x1),
      DK: x0 => x0.send(),
      DL: (x0,x1) => x0.toDataURL(x1),
      DM: x0 => x0.lastName,
      DN: (x0,x1,x2) => globalThis.firebase_auth.sendPasswordResetEmail(x0,x1,x2),
      DO: (x0,x1) => globalThis.firebase_auth.signInWithCredential(x0,x1),
      DP: (x0,x1) => { x0.text = x1 },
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
      EG: x0 => x0.performance,
      EH: (x0,x1) => x0.querySelector(x1),
      EI: (x0,x1) => { x0.max = x1 },
      EJ: x0 => x0.abort(),
      EK: x0 => x0.close(),
      EL: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      EM: x0 => x0.firstName,
      EN: (x0,x1,x2) => ({errorMap: x0,persistence: x1,popupRedirectResolver: x2}),
      EO: (x0,x1) => globalThis.firebase_auth.signInWithPopup(x0,x1),
      EP: x0 => x0.trustedTypes,
      F: () => new Error().stack,
      FB: (o, p, v) => o[p] = v,
      FC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      FD: x0 => x0.activeElement,
      FE: x0 => x0.matches,
      FF: x0 => x0.tiltX,
      FG: (d, digits) => d.toFixed(digits),
      FH: (x0,x1) => { x0.title = x1 },
      FI: (x0,x1) => { x0.disabled = x1 },
      FJ: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      FK: x0 => x0.height,
      FL: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      FM: x0 => x0.name,
      FN: (x0,x1) => globalThis.firebase_auth.initializeAuth(x0,x1),
      FO: x0 => x0.signOut(),
      FP: () => globalThis.console,
      G: s => JSON.stringify(s),
      GB: () => [],
      GC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      GD: x0 => x0.parentNode,
      GE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      GF: x0 => x0.pointerType,
      GG: x0 => x0.maxHeight,
      GH: (x0,x1) => x0.vibrate(x1),
      GI: (x0,x1) => { x0.scrollLeft = x1 },
      GJ: (x0,x1) => { x0.withCredentials = x1 },
      GK: x0 => x0.width,
      GL: (x0,x1) => x0.getContext(x1),
      GM: x0 => x0.email,
      GN: () => globalThis.firebase_auth.browserPopupRedirectResolver,
      GO: x0 => x0.call(),
      GP: x0 => x0.trustedTypes,
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (a, i) => a.push(i),
      HC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      HD: x0 => x0.tagName,
      HE: f => f.dartFunction,
      HF: x0 => x0.pointerId,
      HG: x0 => x0.maxWidth,
      HH: x0 => x0.arrayBuffer(),
      HI: (x0,x1) => { x0.spellcheck = x1 },
      HJ: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      HK: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      HL: x0 => x0.format,
      HM: x0 => x0.user,
      HN: () => globalThis.firebase_auth.debugErrorMap,
      HO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      HP: (x0,x1) => { x0.crossOrigin = x1 },
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Int8Array(x0),
      IC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.target,
      IE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      IF: x0 => x0.getCoalescedEvents(),
      IG: x0 => x0.minHeight,
      IH: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      II: (x0,x1) => { x0.disabled = x1 },
      IJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      IK: (x0,x1) => x0.createImageBitmap(x1),
      IL: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      IM: x0 => x0.state,
      IN: () => globalThis.firebase_auth.browserSessionPersistence,
      IO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      IP: (o, t) => typeof o === t,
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
      JG: x0 => x0.minWidth,
      JH: x0 => x0.status,
      JI: (x0,x1) => x0.querySelectorAll(x1),
      JJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      JK: x0 => new Blob(x0),
      JL: x0 => x0.data,
      JM: x0 => x0.id_token,
      JN: () => globalThis.firebase_auth.browserLocalPersistence,
      JO: (x0,x1,x2) => x0.onIdTokenChanged(x1,x2),
      JP: (o) => Array.isArray(o) || o instanceof Array,
      K: o => o,
      KB: x0 => new Uint8Array(x0),
      KC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      KD: x0 => x0.clientX,
      KE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      KF: s => s.toUpperCase(),
      KG: (x0,x1) => x0.removeProperty(x1),
      KH: (x0,x1) => x0.fetch(x1),
      KI: (x0,x1,x2) => x0.insertAdjacentHTML(x1,x2),
      KJ: (x0,x1) => x0.getResponseHeader(x1),
      KK: x0 => x0.close(),
      KL: x0 => x0.canvasKitMaximumSurfaces,
      KM: x0 => x0.code,
      KN: () => globalThis.firebase_auth.indexedDBLocalPersistence,
      KO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      KP: x0 => x0.maxTouchPoints,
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
      LG: (x0,x1) => x0.add(x1),
      LH: x0 => x0.content,
      LI: (x0,x1) => x0.removeChild(x1),
      LJ: x0 => x0.responseText,
      LK: x0 => x0.naturalHeight,
      LL: x0 => x0.nextSibling,
      LM: x0 => x0.authorization,
      LN: (x0,x1) => globalThis.firebase_auth.linkWithCredential(x0,x1),
      LO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      LP: x0 => x0.hardwareConcurrency,
      M: x0 => x0.index,
      MB: x0 => new Int16Array(x0),
      MC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      MD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      ME: o => o.length,
      MF: x0 => x0.flags,
      MG: x0 => x0.data,
      MH: x0 => x0.document,
      MI: (x0,x1) => x0.item(x1),
      MJ: x0 => x0.status,
      MK: x0 => x0.naturalWidth,
      ML: (x0,x1) => x0.debug(x1),
      MM: (x0,x1) => x0.getItem(x1),
      MN: (x0,x1,x2) => ({accessToken: x0,idToken: x1,rawNonce: x2}),
      MO: (x0,x1,x2) => x0.onAuthStateChanged(x1,x2),
      MP: x0 => x0.vendorSub,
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
      NG: (x0,x1) => x0.removeAttribute(x1),
      NH: () => typeof dartUseDateNowForTicks !== "undefined",
      NI: x0 => x0.length,
      NJ: x0 => x0.readyState,
      NK: (x0,x1) => { x0.src = x1 },
      NL: x0 => x0.baseURI,
      NM: x0 => x0.localStorage,
      NN: (x0,x1) => x0.credential(x1),
      NO: x0 => x0.currentUser,
      NP: x0 => x0.productSub,
      O: o => o === undefined,
      OB: x0 => new Int32Array(x0),
      OC: (x0,x1) => x0.querySelector(x1),
      OD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      OE: x0 => x0.language,
      OF: (x0,x1) => x0.error(x1),
      OG: (x0,x1) => { x0.value = x1 },
      OH: () => Date.now(),
      OI: x0 => x0.body,
      OJ: (x0,x1) => { x0.timeout = x1 },
      OK: x0 => x0.displayHeight,
      OL: x0 => x0.hostElement,
      OM: (x0,x1) => x0.key(x1),
      ON: x0 => new firebase_auth.OAuthProvider(x0),
      OO: x0 => x0.tenantId,
      OP: x0 => x0.product,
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
      PG: (x0,x1) => { x0.value = x1 },
      PH: () => 1000 * performance.now(),
      PI: () => globalThis.document,
      PJ: x0 => new WebSocket(x0),
      PK: x0 => x0.displayWidth,
      PL: x0 => x0.location,
      PM: x0 => x0.length,
      PN: (x0,x1) => globalThis.firebase_auth.EmailAuthProvider.credential(x0,x1),
      PO: x0 => globalThis.firebase_auth.signInAnonymously(x0),
      PP: x0 => x0.platform,
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: x0 => new Uint32Array(x0),
      QC: x0 => x0.length,
      QD: x0 => x0.maxTouchPoints,
      QE: () => globalThis.window.FinalizationRegistry,
      QF: s => s.trimRight(),
      QG: x0 => x0.value,
      QH: x0 => x0.debugSkipFontRetryDelay,
      QI: x0 => x0.head,
      QJ: (x0,x1) => new WebSocket(x0,x1),
      QK: x0 => x0.duration,
      QL: (x0,x1) => x0.getModifierState(x1),
      QM: (x0,x1) => x0.removeItem(x1),
      QN: (x0,x1) => ({displayName: x0,photoURL: x1}),
      QO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QP: x0 => x0.languages,
      R: o => o,
      RB: x0 => new Float32Array(x0),
      RC: (x0,x1) => x0.querySelectorAll(x1),
      RD: x0 => x0.platform,
      RE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RF: x0 => x0.blur(),
      RG: x0 => x0.selectionDirection,
      RH: x0 => new Uint8Array(x0),
      RI: () => new AbortController(),
      RJ: x0 => x0.data,
      RK: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      RL: x0 => x0.metaKey,
      RM: (x0,x1,x2) => x0.setItem(x1,x2),
      RN: x0 => ({displayName: x0}),
      RO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RP: x0 => x0.language,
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
      SG: x0 => x0.selectionStart,
      SH: (x0,x1,x2) => x0.set(x1,x2),
      SI: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      SJ: (x0,x1) => { x0.binaryType = x1 },
      SK: (x0,x1) => x0.decode(x1),
      SL: x0 => x0.altKey,
      SM: x0 => x0.baseURI,
      SN: x0 => ({photoURL: x0}),
      SO: x0 => x0.token,
      SP: x0 => x0.deviceMemory,
      T: o => o instanceof RegExp,
      TB: x0 => new Float64Array(x0),
      TC: x0 => x0.remove(),
      TD: Date.now,
      TE: (x0,x1) => x0.unregister(x1),
      TF: (x0,x1) => x0.prepend(x1),
      TG: x0 => x0.selectionEnd,
      TH: x0 => x0.buffer,
      TI: (x0,x1) => globalThis.fetch(x0,x1),
      TJ: x0 => x0.binaryType,
      TK: x0 => x0.image,
      TL: x0 => x0.ctrlKey,
      TM: x0 => x0.document,
      TN: () => ({}),
      TO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      TP: x0 => x0.appVersion,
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
      UG: x0 => x0.value,
      UH: x0 => x0.wasmMemory,
      UI: (x0,x1) => x0.get(x1),
      UJ: x0 => x0.close(),
      UK: x0 => x0.close(),
      UL: x0 => x0.isComposing,
      UM: (x0,x1) => { x0.fetchTimeoutMillis = x1 },
      UN: x0 => x0.reload(),
      UO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      UP: x0 => x0.appName,
      V: o => o,
      VB: x0 => new ArrayBuffer(x0),
      VC: (x0,x1) => x0.append(x1),
      VD: (decoder, codeUnits) => decoder.decode(codeUnits),
      VE: x0 => x0.parent,
      VF: x0 => x0.innerHeight,
      VG: x0 => x0.selectionDirection,
      VH: () => globalThis.window._flutter_skwasmInstance,
      VI: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      VJ: (x0,x1) => x0.send(x1),
      VK: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      VL: x0 => x0.code,
      VM: (x0,x1) => { x0.minimumFetchIntervalMillis = x1 },
      VN: (x0,x1) => globalThis.firebase_auth.updateProfile(x0,x1),
      VO: (x0,x1,x2) => globalThis.firebase_app_check.onTokenChanged(x0,x1,x2),
      VP: x0 => x0.appCodeName,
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
      WG: x0 => x0.selectionStart,
      WH: x0 => x0.fontFallbackBaseUrl,
      WI: (x0,x1) => x0.forEach(x1),
      WJ: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      WK: x0 => new window.ImageDecoder(x0),
      WL: x0 => x0.repeat,
      WM: x0 => x0.settings,
      WN: (x0,x1) => globalThis.firebase_auth.linkWithPopup(x0,x1),
      WO: x0 => new firebase_app_check.ReCaptchaV3Provider(x0),
      WP: (x0,x1) => { x0.src = x1 },
      X: x0 => x0.dotAll,
      XB: (x0,x1,x2) => new DataView(x0,x1,x2),
      XC: x0 => x0.style,
      XD: () => new TextDecoder("utf-8", {fatal: false}),
      XE: (x0,x1) => x0.hasAttribute(x1),
      XF: x0 => x0.height,
      XG: x0 => x0.selectionEnd,
      XH: (x0,x1,x2) => x0.slice(x1,x2),
      XI: x0 => x0.name,
      XJ: (a, s, e) => a.slice(s, e),
      XK: x0 => x0.name,
      XL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      XM: x0 => globalThis.firebase_remote_config.getRemoteConfig(x0),
      XN: (x0,x1) => x0.setCustomParameters(x1),
      XO: x0 => new firebase_app_check.ReCaptchaEnterpriseProvider(x0),
      XP: (x0,x1) => { x0.currentTime = x1 },
      Y: x0 => x0.unicode,
      YB: (o, p) => o[p],
      YC: x0 => x0.debugShowSemanticsNodes,
      YD: (a, i, v) => a[i] = v,
      YE: x0 => x0.type,
      YF: x0 => x0.width,
      YG: (x0,x1) => { x0.name = x1 },
      YH: (x0,x1) => x0.decode(x1),
      YI: x0 => x0.statusText,
      YJ: x0 => globalThis.Object.keys(x0),
      YK: x0 => x0.repetitionCount,
      YL: x0 => globalThis.Wakelock.toggle(x0),
      YM: x0 => globalThis.firebase_core.getApp(x0),
      YN: (x0,x1) => x0.addScope(x1),
      YO: x0 => ({provider: x0}),
      YP: x0 => x0.pause(),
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
      ZG: (x0,x1) => { x0.placeholder = x1 },
      ZH: (x0,x1) => x0.adoptText(x1),
      ZI: x0 => x0.url,
      ZJ: x0 => x0.size,
      ZK: x0 => x0.frameCount,
      ZL: (x0,x1) => x0.appendChild(x1),
      ZM: () => globalThis.firebase_core.getApp(),
      ZN: () => new firebase_auth.GoogleAuthProvider(),
      ZO: (x0,x1) => globalThis.firebase_app_check.initializeAppCheck(x0,x1),
      ZP: x0 => x0.currentTime,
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
      aG: (x0,x1) => { x0.autocomplete = x1 },
      aH: x0 => x0.first(),
      aI: x0 => x0.status,
      aJ: x0 => x0.send(),
      aK: x0 => x0.selectedTrack,
      aL: x0 => x0.id,
      aM: x0 => x0.name,
      aN: (x0,x1) => globalThis.firebase_auth.reauthenticateWithCredential(x0,x1),
      aO: (o, p, v) => o[p] = v,
      aP: (x0,x1) => { x0.loop = x1 },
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
      bG: (x0,x1) => { x0.type = x1 },
      bH: x0 => x0.next(),
      bI: x0 => x0.getReader(),
      bJ: x0 => x0.type,
      bK: x0 => x0.completed,
      bL: (x0,x1) => x0.createElement(x1),
      bM: (x0,x1) => { x0.defaultConfig = x1 },
      bN: (x0,x1) => globalThis.firebase_auth.reauthenticateWithPopup(x0,x1),
      bO: (x0,x1) => globalThis.firebase_app_check.getToken(x0,x1),
      bP: x0 => x0.play(),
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
      cG: (x0,x1) => { x0.name = x1 },
      cH: x0 => x0.current(),
      cI: x0 => x0.read(),
      cJ: x0 => x0.response,
      cK: x0 => x0.ready,
      cL: (x0,x1) => { x0.id = x1 },
      cM: (x0,x1) => globalThis.firebase_remote_config.getBoolean(x0,x1),
      cN: x0 => x0.delete(),
      cO: (x0,x1) => globalThis.firebase_analytics.setAnalyticsCollectionEnabled(x0,x1),
      cP: () => new AudioContext(),
      d: (x0,x1) => x0.didCreateEngineInitializer(x1),
      dB: Function.prototype.call.bind(DataView.prototype.getUint8),
      dC: (x0,x1) => x0[x1],
      dD: s => s.trim(),
      dE: x0 => x0.y,
      dF: (x0,x1) => { x0.content = x1 },
      dG: (x0,x1) => { x0.placeholder = x1 },
      dH: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      dI: x0 => x0.value,
      dJ: x0 => x0.vendor,
      dK: x0 => x0.tracks,
      dL: (x0,x1) => { x0.src = x1 },
      dM: x0 => globalThis.firebase_remote_config.fetchAndActivate(x0),
      dN: (x0,x1) => x0.getIdToken(x1),
      dO: (x0,x1) => globalThis.firebase_analytics.initializeAnalytics(x0,x1),
      dP: (x0,x1) => x0.createMediaElementSource(x1),
      e: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eB: (b, o) => new DataView(b, o),
      eC: x0 => x0.length,
      eD: x0 => x0.classList,
      eE: x0 => x0.x,
      eF: (x0,x1) => { x0.name = x1 },
      eG: (x0,x1) => { x0.scrollTop = x1 },
      eH: x0 => x0.v8BreakIterator,
      eI: x0 => x0.done,
      eJ: x0 => x0.navigator,
      eK: () => globalThis.window.ImageDecoder,
      eL: (x0,x1) => { x0.async = x1 },
      eM: (x0,x1,x2) => globalThis.firebase_core.registerVersion(x0,x1,x2),
      eN: x0 => x0.providerId,
      eO: (x0,x1,x2) => globalThis.firebase_analytics.setUserProperties(x0,x1,x2),
      eP: x0 => x0.createStereoPanner(),
      f: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      fB: (b, o, l) => new DataView(b, o, l),
      fC: (string, token) => string.split(token),
      fD: x0 => x0.relatedTarget,
      fE: x0 => x0.top,
      fF: (x0,x1) => x0.removeChild(x1),
      fG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      fH: () => globalThis.Intl,
      fI: x0 => x0.cancel(),
      fJ: () => new FileReader(),
      fK: x0 => x0.status,
      fL: (x0,x1) => { x0.charset = x1 },
      fM: x0 => x0.sessionStorage,
      fN: x0 => x0.uid,
      fO: (x0,x1,x2,x3) => globalThis.firebase_analytics.logEvent(x0,x1,x2,x3),
      fP: (x0,x1) => x0.connect(x1),
      g: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      gB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      gC: o => o instanceof Array,
      gD: x0 => x0.hasFocus(),
      gE: x0 => x0.left,
      gF: x0 => x0.firstChild,
      gG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      gH: (x0,x1) => x0.segment(x1),
      gI: x0 => x0.body,
      gJ: (x0,x1) => x0.readAsArrayBuffer(x1),
      gK: x0 => x0.response,
      gL: (x0,x1) => { x0.type = x1 },
      gM: x0 => globalThis.firebase_auth.OAuthProvider.credentialFromError(x0),
      gN: x0 => x0.providerData,
      gO: x0 => x0.measurementId,
      gP: x0 => x0.load(),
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
      hG: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      hH: x0 => x0.index,
      hI: x0 => x0.headers,
      hJ: x0 => x0.result,
      hK: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      hL: (x0,x1) => x0.querySelector(x1),
      hM: x0 => x0.session,
      hN: x0 => x0.tenantId,
      hO: x0 => x0.appId,
      hP: x0 => x0.destination,
      i: x0 => new Promise(x0),
      iB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      iC: a => a.length,
      iD: x0 => x0.body,
      iE: x0 => x0.offsetTop,
      iF: x0 => x0.hostElement,
      iG: x0 => x0.keyCode,
      iH: x0 => x0.next(),
      iI: x0 => x0.signal,
      iJ: (x0,x1) => x0.getRandomValues(x1),
      iK: (x0,x1) => { x0.responseType = x1 },
      iL: (x0,x1) => x0.canShare(x1),
      iM: x0 => x0.phoneNumber,
      iN: x0 => x0.refreshToken,
      iO: x0 => x0.messagingSenderId,
      iP: x0 => x0.code,
      j: (x0,x1,x2) => x0.call(x1,x2),
      jB: (t, s) => t.set(s),
      jC: (x0,x1) => x0.test(x1),
      jD: x0 => x0.visibilityState,
      jE: x0 => x0.scrollLeft,
      jF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jG: (x0,x1) => x0.scrollIntoView(x1),
      jH: x0 => x0.value,
      jI: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      jJ: () => globalThis.crypto,
      jK: () => new XMLHttpRequest(),
      jL: (x0,x1) => x0.share(x1),
      jM: x0 => x0.uid,
      jN: x0 => x0.photoURL,
      jO: x0 => x0.authDomain,
      jP: x0 => x0.message,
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
      kG: x0 => x0.multiViewEnabled,
      kH: x0 => x0.done,
      kI: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      kJ: l => new DataView(new ArrayBuffer(l)),
      kK: x0 => globalThis.URL.createObjectURL(x0),
      kL: x0 => x0.message,
      kM: x0 => x0.enrollmentTime,
      kN: x0 => x0.phoneNumber,
      kO: x0 => x0.projectId,
      kP: x0 => x0.error,
      l: x0 => new Array(x0),
      lB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      lC: x0 => x0.navigator,
      lD: x0 => x0.disconnect(),
      lE: x0 => x0.offsetParent,
      lF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      lG: (x0,x1) => x0.replaceWith(x1),
      lH: (o, m, a) => o[m].apply(o, a),
      lI: (o, p) => p in o,
      lJ: x0 => x0.abort(),
      lK: x0 => ({type: x0}),
      lL: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      lM: x0 => x0.factorId,
      lN: x0 => x0.lastSignInTime,
      lO: (x0,x1,x2,x3,x4,x5,x6,x7) => ({apiKey: x0,authDomain: x1,databaseURL: x2,projectId: x3,storageBucket: x4,messagingSenderId: x5,measurementId: x6,appId: x7}),
      lP: x0 => x0.duration,
      m: o => [o],
      mB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      mC: Function.prototype.call.bind(String.prototype.toLowerCase),
      mD: x0 => new Intl.Locale(x0),
      mE: x0 => x0.offsetY,
      mF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      mG: (x0,x1) => { x0.className = x1 },
      mH: x0 => x0.iterator,
      mI: x0 => x0.groups,
      mJ: (a, l) => a.length = l,
      mK: (x0,x1) => new Blob(x0,x1),
      mL: x0 => x0.click(),
      mM: x0 => x0.displayName,
      mN: x0 => x0.creationTime,
      mO: (x0,x1) => globalThis.firebase_core.initializeApp(x0,x1),
      mP: (x0,x1) => { x0.playbackRate = x1 },
      n: (o0, o1) => [o0, o1],
      nB: Function.prototype.call.bind(DataView.prototype.getUint32),
      nC: Object.is,
      nD: x0 => x0.region,
      nE: x0 => x0.offsetX,
      nF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      nG: (x0,x1) => { x0.tabIndex = x1 },
      nH: () => globalThis.Symbol,
      nI: (a, i) => a.splice(i, 1),
      nJ: (a, s, e) => a.splice(s, e),
      nK: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      nL: x0 => x0.remove(),
      nM: x0 => x0.hints,
      nN: x0 => x0.metadata,
      nO: x0 => globalThis.firebase_core.initializeApp(x0),
      nP: (x0,x1) => { x0.volume = x1 },
      o: (o0, o1, o2) => [o0, o1, o2],
      oB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      oC: x0 => x0.vendor,
      oD: x0 => x0.script,
      oE: (o, p, r) => o.replace(p, () => r),
      oF: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      oG: (x0,x1) => { x0.action = x1 },
      oH: (x0,x1) => new Intl.Segmenter(x0,x1),
      oI: a => a.pop(),
      oJ: x0 => x0.naturalHeight,
      oK: x0 => x0.arrayBuffer(),
      oL: (o, a) => o + a,
      oM: x0 => x0.tenantId,
      oN: x0 => x0.isAnonymous,
      oO: x0 => x0.storageBucket,
      oP: (x0,x1) => { x0.crossOrigin = x1 },
      p: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      pB: Function.prototype.call.bind(DataView.prototype.getInt32),
      pC: (x0,x1) => x0.createTextNode(x1),
      pD: x0 => x0.language,
      pE: (o, p, r) => o.replaceAll(p, () => r),
      pF: x0 => x0.history,
      pG: (x0,x1) => { x0.method = x1 },
      pH: x0 => x0.Segmenter,
      pI: x0 => new WeakRef(x0),
      pJ: x0 => x0.naturalWidth,
      pK: (x0,x1) => x0.transferFromImageBitmap(x1),
      pL: x0 => x0.children,
      pM: x0 => x0.phoneNumber,
      pN: x0 => x0.emailVerified,
      pO: x0 => x0.databaseURL,
      pP: (x0,x1) => { x0.preload = x1 },
      q: (x0,x1,x2) => { x0[x1] = x2 },
      qB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      qC: (x0,x1) => { x0.id = x1 },
      qD: x0 => x0.languages,
      qE: x0 => x0.deltaMode,
      qF: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      qG: (x0,x1) => { x0.noValidate = x1 },
      qH: () => new TextDecoder(),
      qI: x0 => x0.deref(),
      qJ: (x0,x1) => x0.createElement(x1),
      qK: x0 => x0.rasterEndMilliseconds,
      qL: (x0,x1) => { x0.download = x1 },
      qM: x0 => x0.email,
      qN: x0 => x0.email,
      qO: x0 => x0.apiKey,
      qP: x0 => x0.extraAssets,
      r: (o, p) => o[p],
      rB: o => o instanceof Uint16Array,
      rC: (x0,x1) => { x0.nonce = x1 },
      rD: (x0,x1) => x0.observe(x1),
      rE: x0 => x0.deltaY,
      rF: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      rG: x0 => x0.click(),
      rH: (map, o, v) => map.set(o, v),
      rI: () => globalThis.WeakRef,
      rJ: (x0,x1) => { x0.pointerEvents = x1 },
      rK: x0 => x0.rasterStartMilliseconds,
      rL: (x0,x1) => { x0.display = x1 },
      rM: (x0,x1) => globalThis.firebase_auth.getMultiFactorResolver(x0,x1),
      rN: x0 => x0.displayName,
      rO: x0 => x0.options,
      rP: x0 => x0.fontManifest,
      s: () => globalThis,
      sB: Function.prototype.call.bind(DataView.prototype.getUint16),
      sC: x0 => x0.nonce,
      sD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      sE: x0 => x0.deltaX,
      sF: o => Object.keys(o),
      sG: (x0,x1) => x0.getElementsByClassName(x1),
      sH: (map, o) => map.get(o),
      sI: o => o.byteLength,
      sJ: (x0,x1) => { x0.height = x1 },
      sK: x0 => x0.imageBitmaps,
      sL: x0 => x0.style,
      sM: x0 => x0.customData,
      sN: x0 => globalThis.firebase_auth.multiFactor(x0),
      sO: () => globalThis.firebase_core.SDK_VERSION,
      sP: x0 => x0.assetManifest,
      t: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tB: o => o instanceof Int16Array,
      tC: () => globalThis.window.flutterConfiguration,
      tD: x0 => new ResizeObserver(x0),
      tE: x0 => x0.wheelDeltaY,
      tF: x0 => x0.state,
      tG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      tH: () => new WeakMap(),
      tI: (a, i) => a.splice(i, 1)[0],
      tJ: (x0,x1) => { x0.width = x1 },
      tK: (x0,x1) => { x0.height = x1 },
      tL: (x0,x1) => { x0.href = x1 },
      tM: x0 => x0.message,
      tN: x0 => x0.toJSON(),
      tO: (x0,x1) => x0.debug(x1),
      tP: x0 => x0.buildConfig,
      u: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uB: Function.prototype.call.bind(DataView.prototype.getInt16),
      uC: (x0,x1) => x0.attachShadow(x1),
      uD: (x0,x1) => x0.getPropertyValue(x1),
      uE: x0 => x0.wheelDeltaX,
      uF: x0 => x0.state,
      uG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      uH: (handle) => clearInterval(handle),
      uI: () => new XMLHttpRequest(),
      uJ: x0 => x0.style,
      uK: (x0,x1) => { x0.width = x1 },
      uL: (x0,x1) => ({files: x0,text: x1}),
      uM: x0 => x0.code,
      uN: x0 => x0.user,
      uO: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      uP: x0 => x0.length,
      v: (x0,x1) => ({addView: x0,removeView: x1}),
      vB: o => o instanceof Uint8ClampedArray,
      vC: (x0,x1) => x0.createElement(x1),
      vD: x0 => globalThis.parseFloat(x0),
      vE: x0 => x0.bottom,
      vF: (x0,x1) => x0.go(x1),
      vG: (x0,x1) => x0.dispatchEvent(x1),
      vH: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      vI: (x0,x1) => { x0.responseType = x1 },
      vJ: (x0,x1) => { x0.src = x1 },
      vK: x0 => x0.convertToBlob(),
      vL: x0 => ({files: x0}),
      vM: x0 => x0.idToken,
      vN: x0 => globalThis.firebase_auth.OAuthProvider.credentialFromResult(x0),
      vO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vP: x0 => x0.getReader(),
      w: (l, r) => l === r,
      wB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      wC: x0 => x0.scale,
      wD: (x0,x1) => x0.getComputedStyle(x1),
      wE: x0 => x0.right,
      wF: x0 => x0.hash,
      wG: (x0,x1) => x0.createEvent(x1),
      wH: () => Date.now(),
      wI: x0 => x0.hostname,
      wJ: () => globalThis.document,
      wK: (x0,x1,x2) => new ImageData(x0,x1,x2),
      wL: x0 => ({text: x0}),
      wM: x0 => x0.secret,
      wN: x0 => x0.username,
      wO: (x0,x1) => ({createScript: x0,createScriptURL: x1}),
      wP: x0 => x0.value,
      x: x0 => x0.random(),
      xB: Function.prototype.call.bind(DataView.prototype.setInt32),
      xC: x0 => x0.visualViewport,
      xD: x0 => x0.documentElement,
      xE: x0 => x0.clientY,
      xF: x0 => x0.location,
      xG: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      xH: (x0,x1,x2) => x0.insertBefore(x1,x2),
      xI: x0 => x0.port,
      xJ: x0 => x0.src,
      xK: (x0,x1) => x0.getContext(x1),
      xL: () => ({}),
      xM: x0 => x0.accessToken,
      xN: x0 => x0.providerId,
      xO: (x0,x1,x2) => x0.createPolicy(x1,x2),
      xP: x0 => x0.done,
      y: () => globalThis.Math,
      yB: Function.prototype.call.bind(DataView.prototype.setUint32),
      yC: x0 => x0.devicePixelRatio,
      yD: x0 => x0.computedStyleMap(),
      yE: x0 => x0.clientX,
      yF: x0 => x0.search,
      yG: x0 => x0.readText(),
      yH: x0 => x0.id,
      yI: x0 => x0.protocol,
      yJ: x0 => x0.decode(),
      yK: (x0,x1) => new OffscreenCanvas(x0,x1),
      yL: (x0,x1,x2) => new File(x0,x1,x2),
      yM: x0 => x0.signInMethod,
      yN: x0 => x0.profile,
      yO: (x0,x1) => x0.createScriptURL(x1),
      yP: x0 => x0.read(),
      z: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      zB: Function.prototype.call.bind(DataView.prototype.setInt16),
      zC: x0 => x0.height,
      zD: (x0,x1) => x0.get(x1),
      zE: x0 => x0.changedTouches,
      zF: x0 => x0.pathname,
      zG: x0 => x0.clipboard,
      zH: x0 => x0.offsetHeight,
      zI: x0 => x0.location,
      zJ: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      zK: x0 => x0.allocationSize(),
      zL: (x0,x1) => { x0.type = x1 },
      zM: x0 => x0.providerId,
      zN: x0 => x0.isNewUser,
      zO: (x0,x1,x2) => x0.createScript(x1,x2),
      zP: x0 => x0.body,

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
