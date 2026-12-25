import { isUint8Array } from "./isUint8Array";

// Table-driven hex: avoids per-byte toString/padStart joins and Array.includes checks.
const HEX: string[] = new Array( 256 );
for( let i = 0; i < 256; i++ ) HEX[i] = (i < 16 ? "0" : "") + i.toString(16);

const VAL = new Int16Array( 128 );
for( let i = 0; i < 128; i++ ) VAL[i] = -1;
for( let c = 0; c < 10; c++ ) VAL[48 + c] = c;
for( let c = 0; c < 6; c++ )
{
    VAL[97 + c] = 10 + c;
    VAL[65 + c] = 10 + c;
}

export function toHex( buff: Uint8Array ): string
{
    if( !isUint8Array( buff ) )
    throw new TypeError('toHex expects an `Uint8Array`;');

    const n = buff.length;
    if( n > 64 && typeof Buffer !== "undefined" )
    return Buffer.from( buff.buffer, buff.byteOffset, n ).toString("hex");

    let out = "";
    for( let i = 0; i < n; i++ ) out += HEX[ buff[i] ];
    return out;
}

export function fromHex( str: string ): Uint8Array
{
    if( typeof str !== "string" )
    throw new TypeError('fromHex expects an hexadecimal string;');

    if( str.length % 2 !== 0 ) str = '0' + str;
    const len = str.length / 2;
    const out = new Uint8Array( len );

    for( let i = 0, j = 0; i < len; i++, j += 2 )
    {
        const hi = str.charCodeAt( j );
        const lo = str.charCodeAt( j + 1 );
        const h = hi < 128 ? VAL[hi] : -1;
        const l = lo < 128 ? VAL[lo] : -1;
        if( h < 0 || l < 0 )
        throw new TypeError('fromHex expects an hexadecimal string; input was: ' + str.toLowerCase() );

        out[i] = (h << 4) | l;
    }
    return out;
}
