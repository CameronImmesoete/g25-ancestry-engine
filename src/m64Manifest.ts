import { decodeUtf8Bytes, inflateRawBase64 } from './inflateRaw.js';
import type { ExtendedMapEpoch, OhgeBasisKind } from './ohgeDecode.js';
import type { RegionalWorldScopeId } from './types.js';

/** Tight 4 KiB-aligned fail-closed output ceiling guarding M64 manifest raw-DEFLATE decoding. */
export const M64_MANIFEST_MAX_INFLATED_BYTES = 69632 as const;

export interface M64ShardManifestEntry {
  readonly shardPath: string;
  readonly subpath: string;
  readonly track: 'track_a' | 'track_b';
  readonly granularity: 'pooled';
  readonly epoch: ExtendedMapEpoch;
  readonly worldScope: RegionalWorldScopeId;
  readonly basisKind: OhgeBasisKind;
  readonly vectorDims: number;
  readonly vectorScale: number;
  readonly rows: number;
  readonly individuals: number;
  readonly effectiveN: number;
  readonly kdeQuarantinedRows: number;
  readonly diasporaRows: number;
  readonly inflatedBytes: number;
  readonly ohgeFileBytes: number;
  readonly compressedBodyBytes: number;
  readonly maxOutputLengthCap: number;
  readonly crc32Compressed: string;
  readonly sha256Inflated: string;
  readonly sha256File: string;
  readonly uniqueDoiCount: number;
}

export interface M64TrackSummary {
  readonly shardCount: number;
  readonly totalRows: number;
  readonly totalIndividuals: number;
  readonly totalEffectiveN: number;
  readonly totalOhgeBytes: number;
  readonly totalInflatedBytes: number;
  readonly uniqueDois: number;
}

export interface M64ShardManifest {
  readonly schemaVersion: string;
  readonly version: string;
  readonly deliveryTier: 'tier1b_pooled';
  readonly totalShards: number;
  readonly totalOhgeBytes: number;
  readonly combinedUniqueDois: number;
  readonly trackA: M64TrackSummary;
  readonly trackB: M64TrackSummary;
  readonly shards: readonly M64ShardManifestEntry[];
}

export interface OhgeShardIntegrityEntry {
  readonly sha256File: string;
  readonly sha256Inflated: string;
  readonly crc32Compressed: string;
  readonly ohgeFileBytes: number;
  readonly inflatedBytes: number;
  readonly maxOutputLengthCap: number;
}

const M64_MANIFEST_Z64 = 'xb3bklxHsiX2L/XMruP3C990zkhmMsk0kkbSi0xGi4tHEzYkQQFkj1pj599lUWyyydw7gcqsBPVCkEVUVAK5Mrb78uVr/denj+Pb+r79H/Xh47v3Pzx9/fT+27/WX/6Gf/ne5C/ftx/erfr401/oWZ7x6aunv/322379yqzv3v2tPvz9f3tXH56+fvrpXX3A/s2P799/V/Ppq6ef3v/UvvtP37YP8+PT1yn/+MJ//Pav9a9//6k+Pn3tyQL81dN4/31/90PN//2Hd//3z/Uf3r/7+PQ1y/6GD2385//m6ev/+vRxH/Nv73/+4aenr8X+cdT/+v6/7N8JlP/4wn//w3z3t3fz5/bdPp2N//H1/3atGj+9+1v9T09fm7s+px1fDVMExW8nre/aTzV/faVs6PDV08+/e4UU/u//eIn/eniJ8YeX6Jx49hJJ5Lc/zO9fI5ExPiMfX6SYqOv5i0R2MPE/vkpm+/evfnltH5++/j//8TL/5/bTt/sd2y/+L+0vfyX9yy9v27/8+KG+fffxp/cf3o1/qZ8/vP+xnjcqnr56+vhz//GXb3v+lw2QX878l5vOePnNv/7gb9rTV09//dB++Pm79uHdT39/+vrpN+zUj+/H/lG/O+rpq6f/8v7Dd/M/jfc/1tPXT7+c/PTVU28f3338H979MDeC13o33rXvvvkr6Tek8wW346f3H/7Du+/3X7j++t//abTv6ulrBAD46unDy9skml89vfv9G2RuXz3V79Fj/gzy1dN/nvW//Nw+tB9+2sD95V1G86+e5rv28cf3H9ovX4J93h/fJDBj+urlo/bfvfvut/fV2fTlk/Djh/r4sea/vp9//+f/A/zq6fv2//zHn3/68eef/sf64a8/fftv7cenrwnSUemrp/FhMP3bb9+9/3q4gxDtz+nHbxup/YqWp6+fwqdWoODIbGNpZC9Sdg1BY+zT5vTyltC6lzSenqBVpFoV3X47c/8Jnr5+YtDmZrpSosciIvSmGm2COkkKkA1ZsxLXdHRPqmFzQBNfAP3pd5j9xyfI8d+/ugms39cP7W1Q/f0JjwTqPveRME2/QCnhBUoJ4RnsHKWcnwcpMW0sX2AUkcCvYBQRhW/GqM5K0rIzjObMNFYSgJhtjMQGshxXa6ggwJTgPosJcoWmWStP7wy4TGVdYrSsdVLiMX0yz9WFIG0CFOhsRmsti6KFZNkMWecQMOqEaKIlJxilvBGj1T7+9E37+O6NQD0c89Br9dfDHwlZhLjALCr8EbMo/ux4jlmCV2DWaJcMB8zm1XsVMe+4V7tQk4h1hllcTN7aTDXG6LCypSWplxgs5oXQW1sGjhhs5bmYJqRo0zVgXmI2S3KhRHcbbXHzggY0hwIsLENvKwRloEUhCq6gPksWtrF4dH8EZj++//mnbx8E3POzHoneP/6ER0JYLwCsf4SvniP3FcBFgSNuM+EKapPsZsyOJm1h6BlmzTJBeELLcFLuYwzEKnOmajiUmu1LMAfGWEtHs7QSgbkQIPkSswSmnOFonJpi7G0Qd6/g6cCVJmssyESm5jVbA+3T5+RCmX5WC/CtkP25f/Oxfbvfim/a+vBuvBW2V897KHQPP+WhRcPl/UsX1y+dA1heUy3sWuPy4n354vm9S0I3Q7i1LoOFzyA8xyCZ7oHBbqsqiUkBete2pM2RXCCLc/Zooy1fU9Eb6wxa0PBw7SZbLxIunN0ykCfONmdWCLKswh5rLkPSLBkmC9eknIoZsyBOIKw3Qrh9XxsBH98G3MtTHgnXX89+JEjZLvuvi1vWrlyz9nmUhufxmhXWaygVyttROjwjO/tpcVC4RiUMh1TyPpySy9gWLBzWtHcrWUNztW4r0wuTVRssbVlwiVIoXa0VZ7J0dwkstG6Z3fcFXDR8GrdWgWxSEtZ70+lJQUgvt8slSvE1N+14/+OP9eGb/uH9D/9v3c0RfOqUm2H6h8O+PE/AQZc4zUugCj67X+EJCD8P19zPzwNeOSWuFQacgreXBjbahOrz9F6da00BwcULanWQUW0w+gtCPadkTGQuq5zB1tuyhpObDeU161AaLKI0Y+8avWkVD622ahSzMppINdrtXo4++5SptkanHJNmt84niDW5GbH3EQXXz3gsWh9NFihcQDXwj0h1e468AtR4RfWKpnHAqQZfg6m63Y5SLWJOOm26ytA8sEWfPEoEu05t2EcbPGtJ+lxzcPexb0mnWRXUo8lYsWQdiIJBPDjTgUhDudYahCA+vKKHKItIanqUiuiYvVStlfTZAHKdFbCIt9+r93dcnznowbfrF6ELSC7L1cyLejX42a9UA/IaiitTz6pW3kzFednKLwTDrXSBrQFD6gy5AMrUiY3nxDa94UIsM6/WSUbSLKgWqEtXtr5yN1/NF0FbZXaoCDpKdVFfzcf+NGAtXZWzwo2tG7AvEGhF7Cs5m3dVbR1bz0y3M7rg9vv1Ed3Xa098LJa/bAfGF5DmPwKar1Bfn4eyBx+AbHKN9dK4nfNqOkEQT0Ec1JGhdIpPXolkEz2Avfm+jXuQYTc0lenDdJHuo8BB2Efikaf1DuIwsXu2kBJyLrZajjz6almdXrqxoCUNeYy2tDPEMkmts7KWbsbw/e3Xp895LF6/SAt2efFe0rRwN9GVcoJTlys4tf2Tbi1mIa0pnBazkDWjRRD2RHjhYWuV8uTWoLMETJhAsCYsroEKY6r0UOhsvuiAU4SmKGFrdl8brkqJSq5lbXSnlitxtI5TBbDNnAv3ACJZxmh8J8/17sP7H75pf72/8bpywM3I/PWcP6Hd0stqIC55gRB9pisMFvqr2AGLk3bLjK6VA2xqt5cD5NxjrDxDaJ8C9VJVOreuFpOl1+iBpdWk2DezT9Ay+yBf2SKmBgojKcphKhvZoU/FpjWqaZu4JlYUddY5G7kUMVROndMVKdtyXr7Qhdpa4wShkrdA9L5O6/TbHwbPh/dXeHlh2uWNqfgM/IYOi0KPzJXhJiGu3Jz72Fsf8WGNqE4f8dNDOLJWV19z80i0B/ceOAtJPRtPSgEQFSapJeSzDWqau1Q9ANNSsURtofdsRQaUAzKVO3IfImvTtm2ad6BBjZhgidkaASNh3Mtc/YaslynRnd3VJw55GEj/efQjoXpsquCCC0h73tA5J60+j1QjPlIB5JZXgEoOejsVoFWJSWdAdfBVoy2gJj33wIkCu/ket9JqQubDtcfyCb1J2qRebUUuo2x+mGXVWmYhshZO57GVMR1tBDuRRF/eRyB106xYHbCJtuGMw8tWo/7mZ/z9JMD1Mx73pP8SrT/RpbqF/eJhz5rXL1R5BU6V/EQqQBh4rRgldL2jHM05sI1TecuylL4ctQ9o3aptwHhop5WLsnWHWqOAFutm+Vfs3kdN2xSJFZdQdXTWiQSDefAUqnJlVNcBWpsyaKuY20KD9EngwyJjpdtQe+EnDm0T3XynPgKwDxIJfPJu/TKs1eX0ii5mrNcqVP48ZHcleoJYvqbHIvDb5VgLhifOU5Z1qZWUz4CqFtnEfULWCAchsRrQJw3XIJc5mqFM23Tr8IWcdsBr2sjonGsYrWgpYsMbKWbiioglyaUroyn0mSuFmvdd9faZsc7aJ78Jrg9gqV5x2ONg+0W5KYQ75QH2GnnASd+PInyVZ/W8GbqwlaWE7Qy6TDG4HIvQhfc/fY1upYsXx0AI0OApqapAS2VZS0J5uXonHqoCnGLNZywqDNh9IBvVLOySRqoyPEcpDppNnNZwN+5iqSwep1ftTVXB/eTU1SMeBtMvQUnhpXZlV5l/KAg+oRz8PD7F+KQYkOu1AN9RCoyYkBpyOsAKg0JayznC58Jc0/scxiu7MPWx0sYYTEsIu/VNTeEaL/eiz7zE56b0q5ZsylVyBbUePoom6+JgxmlICaw2eY9YY2kbPZVhQADkCT5f0/Z//+6vH9pP797/cDc1de2Em9H520F/AjmFh65KLtsqBIlnu9ZY6Suo01DGoyCb0fJaAcBofHsFgD3mbmTOp1XU2rAiC+uIk9gblsueANfIWEBGIbGW4iQU6A1mlBKqG9mBBZg1rK8g9qBG07uO1edYXBv0Dbp2RoqCKgNBmFKcc9corJLrDKZMN+H0Pn7q/Psfh9FHM1R0WZbqpXSVn/XKJBXhNV2/ywk09SoyIW8Hps2cHeG0NA1oCTKr6yBtw2AtbZC9aaZgR8UJc7f4FTm6UdFut8hm1EgdcqCneJY1iOE+YGKrhA5aipzkparS+uQZaUbAOIgdovW2HCaMWneWpv/E1VvoqU+d8jiMfhmC6pJKvWyfrmD0Fd2Tnlyeck35R3G78A8nO084pU9pjWxrdE1zpTFyjOhkFrCXTSQh1Wav4ZrLZa6eKxiXVFXm8sOEFELGqjFBc3P2xFnSV9feslxRIwQU5jLXFbRJW2lWK0gsoMc8o09ve77f3+V/4pAHPuW/RHfPl7zUJc+v8RzXNgP1FdNRkxMdFez5wrk+NcNvL0MpbDidkqdqgWSti0Dri+Yk9zER5sByzm6IaNVSq4aHtGy2hGoxNgAvO+qoJGSxUYzhM3grpZxwtLZ0j+q35FUYlBiAZaQpL9Hdh2VrS+a9LP/FDfgQsD6Ik/r0ffpFYHvcFbyoTf1Z8G5aCn1vRR92rvhqbw92e2+vtIddeFqUTjEyKGuYFTCgYBFEE6/mo/GYDRulN4uK7GMNM4vo0NHBVQ4SqrmqLwacNdYcogC10KYD4mxqw7AjlPdSAJzkHaF38Mm2i9yXD9Y90v/fIe0BvNRrTnsgdv9U1ZRctP5XO/9XlAVxMq5SjasX7u3j/qXeUOqUlqLeWxmKjEksaeCx1qZB93YAjpqatqBixV68hiFYCNYnotAYTQ/q6oJpii/6ghGGkNGp2wRuPaupTpy1jHCGa+jYuy+ArVciNWN7c1lwPy91/YzHwfSLMFOXvT9dMFOkd9NSLNsz4vJqTbtWD2Dk7fVAjmzD1unVytbJqFGuuXCtgdBtrioSh3Dl1deg7jk2eLJaS3TyhPKcwCRHfPak1td08wIOVJrVA6VtQWDDkti6k60LtL1y6MEUk8vH3OtadW9bVfNd/a19dz8rdX7A7cj8xzlfnpMi0oNgKi8FU/jM12T/cHjy83GG6n5iY0EcGVd50+Dbb1C3gYgVZwgVW2YTTQfJIJrRMniNUnbnlwq2aqxWo9eAapbTG8Mildq7MgeEMvKw1aozjzKeHLjZhFE8rdGe1+5fZlC0xT22ecBYngDFjdPwjJHiWyB6JyF19u0Pg+ej6Si8xCZdmlfws12Z7udrBqUnOj4CvWoCkHm7Hjo5s2qcqvgm9dlmBmPv0X0vu24OSoHTRzRs0lmXz6ksEbs8iDkhBu5z4EXcdMFGwQbXJuid0WyWNzdgJAfaxQWbyGwTB0N1LAJtWAyA3qnHmW+F3YLJN5FR1w95GD6/kFbqstm/6PXfUnaa00nZedX95x58UjIInuqgvUcudxcamJvS3EvR2EbJXopaaC249eqDe1Z3XIW+KEWRg4cepqHCs9LRLaYnjrWFUQ7AgM1yD7Cid8qo6obCiorCqzdmWWLr3KPipsf6G/r7q2c87uH+51BRF7skBtcf7q9QnCbEkS8Vk2sTUdG4fSIKNGwonTKm5S6bWnLmiLmQy3K1IcOinJtr5Nh3YTEs5VaSDLWYWNdqvz/z14kodAqZc2xcbimVkkr4Xu8HW57EW+M3nBCby1iLDGlWGjarYXrWGtHNl+gjkPooIupTl+kXwezB/4dfJzB5FQkVeGZWFddJqNvr0DSzuc79J0zHbtVttNraU9mTqpLZGwSYttVr1RY0tR6NuFtfLm3znjNlrTySUGboDE4DzalCckwk7ZPm2KVELOxtUpE20TVxyVJnck7to/HZlSo3ofURHNTnD3scar+sNuqyYJUL4p/jOa7Npl4znMqtgj5UrHG1jwK6Hb4AHiznxhSLcXQdocYSFDVXZQXtORUV4NQwFMcumqk5XvDt071k9IZxdAPEPR5tMjymbBsqFejYYk3EPtfAsTCka5/bLGAVbkM3qoG8TNnxXg71V8S9gYe6dsTDoPolWCg5rKBcCqSQ9ZmvFazyms09OUJUQvyqY2XcPuJn9tWKx+lqVG+umpGLV7aFM1u1mG2JyNLybYWyLSq3dsrHaLICJlNQzb5v3QNEl+/WXqUPZumwyJfMxYgcETJLbZb2oLaXB+aYiOFpqzBib62cFQSvwWi1D9/9/Zvv38/6cL9M6hOH3IzT35/1JxisHpDql2WAw3PYtUW+19irJh9rVyW8Rpsqyu206Yo9YFqnfmpFvLZ6CVSGNCFsrhZlS1wT+mAk1uAYSrBXp2ug65b9CxATH2rXJjqGGTOssOxkrLJy01GQrWN2b9P7KpswOpZ4Go+APmh5ZD+7TQluhep9xNTVIx4K04cTVAeQ6qVT5dWRqbzKp/JIUG3X3WvVqtrtAMVo2KFO5VIpA0Om5e6x2FAIFljvL2JRJyFQ36aTSNvZzPfGvoCmqDvmGgeTStJOnoVL07N3xqZEARi4UG17qCFKzVlNrFbrqksVt32awV5tvPNx/wdwvYWk+sxBD8XqlyGr5LO91VW6Sl7j8HNilOJXt0/9juVTxj6WrXN/iZlZPjbLyatRMS3oc+/eT+vU29oOqS8objIAgqhTwwYV3Jqvw5gUOHLtSxVjprVt2LcUWs6shvvxvl78An2kwAo0gdkkOm9j64Gld/JVf3xo388EfPqcxz7//xQeIA56lGtYfYWIiuREi7pNGa5drmJ8h7N668LnvZS3lQiB3IjcVTBH35N4HhNndI1kZNibTjA7zLIOTP1lMOqw/DCS0oFTUmSNYHZVbi+ZATUTM/ZoIanpEACf4mPvE66c6LqFNo5wtiYVd12uj4Lsgwisz16yX2Y59VJKfbma6vSs/IYFaqQToSqBXhX5yx3DgS0x8XnaZ83ICGqrh/hoyB1jhYzaRnzbQ02nN2WG2ai3hjndRs3uLGFcx+J15kD0vXeasGwMGNvuEjrsscPewladZMS4ELbIoC0qrdHJe4WnPgS+D2CzXnngY2H8ZVmtyyqXL1gtimeUu2dclHhS5bpfrXId/A4rgBGgeHoRNyd2mVuDSr224wQGNUldGFzEc+SKZk1Xsnbfz3xrk5D69vzhw0Xs3LRxj5W5sNmADjYkYIRih8i19uoUl3KswZW1Hd7LaurQIVyPqHLvJ7Y+ecxDUftFPKkOcha/ULPQs1xjYA8DBD3xWsUza+Cr167QHdcueNbKKxuq2Xza9uxXKhodWuAY3Er3bUwV3bM7ublJk20WKMabnnXPPsbBm2rVVIKZbbjNbDG2HrBGgzGJTLp5s7YXYpynxwLF2dJswmrSSeFeC8s3EluPobT+LDLLDzwBXRIF9IZUALITUGpcNVPRuMdMhUGF+XQtdbZaMbtuD9VRsf13lvSCnCOH0bAYe+lFogspIbVga1iDc6/89QPnOhbF9l61LkNou/VNhjnH5Ln2r9HIXpYM5uBBE+beEyBNiJEzRe7V/72FwXoEd/XnsFZ0uSSddunt89rdFDuK/YCOFACpX5P5k8LtMn8s25qlU1GVURPMbXxWuHxqUujokipUZiM2y7p3SrKDLNu3aeSOSelbnNdOTCYtsmdgTw2EMWetks0EgGZfu0rgkTv3iravCk8mmntIENHa4kF31qUPYKsex1P9mQzVwXrqhZD/Y9+fz+qvbZ1O9KgcJ1PU627pdJdZesPcpeO5DXX5cojZXbSjNLTgnNWCNs3JMb3W3AYnFZMUtlx1vTBMS8Pi0DqFaL7QXoBFMbdIeiT3pU1oEtco3MsBiI23kqWB5+phtUZs8+p2r+7vzQzVw7ipP5GVOs74L+B5jfB/hZqKX7yrD63Q1f1otDv2o9PmLF2nVlNdNyMvXbKrBg6nIO7aqXN2geh7hpTcwhEXxhhpsGdHo3m2dZRJd2ttyHJDalvPx4ijmGpGQmSJJGqJGSZvp1/SFhrie9d1yFx1rzzlMWzUY3moP5uByjstpl7Bnf6SlHaJU5Lr8Wl3OEkPsy16OmX6WznvSCloNCE68pA2nGrBKmcYfS5LgL1xF2yz5uixdO/rNQBtBx0KLoYXUzUeTWxsLwnXhqva7GNbrYLi8EzqSUuERoHPatzbdmRp614dyuNop8cTTv+/UE0H5/OLJT7KZ49Xyv/wSDV5xslA9Wr3jnpH9257x0P1tFHKProN2ymqRotDRUZrubb5nsaGlw5cC7us2eElAVVH7xJEsZ0BjovTy7eNv/nQgm1BhYxUO+OSYXmO5YCw+OXi3u6+aNlwDvLojQTfVpy+QT31IHrpzyOW7rY9ewWXv61BTq5TvpqKhn6H7QS23uXcdmJP9Ymotm2pL5FVVVupnXvmJBMFua09LJVy4G04kRZ9ou80FYFD/w6LZUwrLVxEptxXczDfO1UDWnRcGVuk0iUYBaIoluW+TkdE8esL0v6XH9sP9Q9Y/eX7+qndG0t900l/BGp/fDj1/vmz/dS+ef/Dd3+/ACpc4PSfT3y5HJkSw+UFimxXNSkvj+nPXaIYkCejU4O8GuRjEHck+Qxs+3E8z2lQLNNmotym7iUpStchUn12Tqbso3Y0Ok6ZVb3X0rlvXx7DWA40qLnwNOedZK05G23/fcrVcPYQ8E5C1DEjKaQN9C69e04sRSQ6Q2zSXZB9Nft0wzmPhOsJG3UXWDEPMamXV6pkPueVRl9e5YRKcuI5weRwPbgHbgdqrokq7dQqhSOGdRJFICsB2Br9FuqDSwCHxpQ2urYqYWPYXL6Lzsa0fPRDr1/SwnYeGqzq0AwwSwhgkDqQozXajqjbjpqCGm+Li1rGpoCK4zRLQu67W29qrG497KE37JX26j7c+iVumS/zeRCv2qTxKwh95sgzr5TkuN5g+e1Kf94p53TeYTmu7qZztTmdcqdCWLWF3awwjZgooXL7VluqR68C285pzRH9aDkxuZIVU5K6d+2ycyf3TIpcaUoN3bPSTciWxCi0mVTF6pO3JGY9Drd3sAJ3nfhIBH+SJbgLxp8xS5G7p1FuZ6Lqq04pd+xXQeG0AafsfzWM7YiuC4AVRt8r0N5jX5go2mnCjthJcUYCxVVJtP14um67qoNidfaVawO+r2EYm0KoYWM1Hj6GvcQDD6C2Guw4d2yZtJprm7RmIr9eAvg5jN3HEdx96kPR+znO4L6LGD+nD4z7O7Izo0rEqz6ACHcYAbbSMq5THI+BXDs1lVmbmQ7ZESnetsOkMbHrTII9GtVWL0WpeIvMWWW08IDjZaMN4BkVwKjTAQKyQZSmat8h7cArs1pO2mYY+xG0zVu7wES8YdHqM4i7iTO48axHYvYKh3AXUvVSC4iHkRZe6chetceiJ1WuvKz+XUn/tTsCKnQNrzwfuaYG175fZQ1RtZRcu2mKhKTNmpY1zbksRkOyQvE+m6mzZeaBPghI2MRC4NrJ6TIXLU3xWdyn8uAWrRu1sXleF9XJbcVaYZtsaHnDytUJwu4Orb7xrJvRent09X33KhxuViLDSxpB+FmuGQf4a1axkyhPUv7oZbZwTiNQwu18LKsRG5xOYpvKDvNpvCJ2dPQ0yKTqGkJaUBbh5JN7qWsXb3uGWtDXjlD3OtAIQtPWkL3DBR1+SRDYwvH9WXBs07ZaBQBqem3WVoub4/bF3mnuenbNut+J3LcQCa+NsO6Pj7C+sym7pGeF/HIsq894BbD8ipkXU/iZd4DG1eksKt3jq24+zU9Zr87QE63EWnTn3bvRwKEWC1fOTtuFQmbffBvsciG5dXefE6NHPzRlymttW9YFohGrBizoOHzvI27Ni+/tBV2iJbXG3PmXbdDsLzOwdR6ginfC9Ualyx3nPRa6V9UvdwH4UvRy6bt+dyX7snl92Y7lVWUg3y4MlLU0oZ0vCYyWtWDs4QF3K+truSzdo/+owVSUXVefssmsUu81faa27FNpHh2uOq1eSW17Zsg2BZK2/TRoxRp9Yoc1uO9PkExuTrLCGzdvOyuLdL0+T+XzD/O3Mgg3Za/3L5S9fhdYyflgcH0JWOdnu0Ldmr0mdy3zpANzhqst2N5HvRm8MTx2jNppWbvlUepYc3dfu//fsWjCQtvdPzdRC+nJayextu3TxtvO0jcDtlYchrVMZmuPajtEtD1dnBGLc5okrrFNXKdIRR9sfatueuboPSxCzOcpl5BvuW0fDOEH0WCfv3UfCuZLNvfC/TLvl2UDHkUypnBVlH374GH5RFxx7hnMbS9OFfPQtJ48goJmVZm0rkwGLWnbVu8JwURlgKjeRbCH2MG8zb3BQg1J2DpY2CwDE8zW+9BZmDt5dbjvOYe02Ayu1SgrmrC1CG9iwi6A9jAu7LXnPhjEX4QPywPJcMkx3F1EYJx0agh2nQ6D26/iPpm2YvvcNmubdIm72g4SNlmdchE325svxr6HwKMrrRUNSKmPZGmr7W3YPNK6eyWxm+6szh2dQUrbK241Abe5owhnogEwzz7KMrexy8pBvLgFzfZ6XeJnQfdWQuzTpz0WuI8kxQ6bWnZB315NwXrFDALsyIgx0LWVQkq9IyAjndvspyuFBGq+g9M4VhG3EEbfvoLGhrF3XBeYQYAXLGzcbfm2wAremzSMB51XmzvOde7fmYq69Y3etw2XrrkM+sLiiLXtOHigvqQgMPGuHKavdYMr4QnE/hkQ/CYy7MoxN0P0asjwwygwdzq4D8FlVrtZPtuVTRmC16S1iwEe/V138KNddcvyOwYNAw21Vz9nwBIXdOdt2KZTsGgXDbCpsK4NCHG57fKTexFm5t75XiEddwt29HhFDtJB2YjWkLZjinlFq54ZodvtsL94ce6xRcsdtEVuuGljr2xn6zKWtyP1LeTX6SEPQ+nDKC/NA+V12ESAZ7q2mJ2v2cxmO6G84CVg8MqDn/SOMGFtypanHlm7n0+gcIAabTuzNrPZdHChgnPf11uO1Xsg+tQRA7Y4fIGpGR2U3i/Cg0XpvRqMJOqhW2dWmFWLrfdtNRTsy3aosE+YgNYGTtqLEfNtlNcfk6vf1Ht94qiHYfWxHBcfzYcOW7DxjK/ezj4xxUg6yWdlu54zAHeoZsYcI/U0ZiBSOdqabVurWND2kwnohDS2UzLJy2NbulH6qnBbrtFLKX1s74sDZRCo4l2cmHy2vTPbK3hgT9FoCW5ZswVprhcpwkDgRSXT+mRtb+K7/vm8fitPcP2kxz38HyqOMfsswRWf8Ml8TU6rScRZTjswXXVzTYs7UjEqG3KcP/yj696F3fdqNRtsaVkm6qt7TN6BGb7Z20mxnHKqeOQUqi356geVAXrULnCLRVTbXsZhpJ3ZomNuN6NFO1RutFU9ciJrwKhuQpP7OL1c7c7L9XGgfRCv9clL9rHwvZSBX05v7X6LN+OTSAKy6xbEdocF8Yim5gNOdxUcbPq0bayiqwH0Mg2l7d86YqrS3OGDU3RCCijvLBmOrDQlqEME9vbgrMptlS2jr5ptR272GpVNuoGugdtQzmtuq85p2L1BwtiR2JPGDQYYnwTZwzitVxz5OOx+ESaLDltglwLbK8ZZrxgsbP+zY0l7vePCexouaBYCrc6TiPogjp3Fit7WXlnYwW1aQYrgi5ftaezYYVozB4zcKchLMwP3NO0YqpE4qTsbL+uRwYXlM2XsZKLpKdIXWGjz5MFis+OaNQYst8x4E5X1G9beymJdPehhUH0kd2X+eT8Xueoz9BojTeITsYG4Xc3VeOEnboTpnJp7P/A8KXtuqaxS24nDow2f0taaPLrxdtScEr1SFrUlw0Y47KiNObNNnPNwze7ca6CWCriXZrV89l57aSGKd9xxn1Wry8IpCJFRe9armsXb6vjM0gVfj9PfZQm/icK6ds7NKL0eSPwwEksP0W70kkv5BxkXgD7r1fyX14wGCFKOji/sZFdT3Z2A71gHf8mrPrUt4D45V0oE9hYmU6N33bnB23WwqbY+dHgPa15EL4GC3nAhN8SyOCzZzCLTVUxbX5u1JWH2Mm6g6VFz7piOROxAO4e7dqzGSpG2ptIv1gqHO9XvAOtbWKzzUx4H1EfxWMafZQWYntnujyTYrsTH8ZUIXjVtY71dZthJMURPZ7GC0oimdFkva4UD0JA77Xih3AyrEm6vTehEO5Z15wczsyFsv8s62GqMlxFASA3fz/qFS+faT3h2I6cuO384a2+CjdWCUy0IcJBnb+zrhrzsTyLr7SzWp856HFYfzGNdAlYuB63PrHfPrlJOvNyuSmL1DkFsD2nT+XQcsIFqsidUe9c1t7KqSINmLGAegyQn2Sj0nZA1hAbzHoj2pSygB4WhbzFjnxq+V8AbTCCbDG27vjUc5bJ/UI3ttNDl5bYNWtRybz/CqYX2PUB9MxnwiaMe+Ox/JAngR7bVLu9VuToeoFcgdSdVnokLr8Zia+Q9aVq8QwbPzTDnbtNJ5gBT0rmdBSY2ZVqLB3fR6dmawt7tJnPOtbUDEdtds+ggL2xoVKqwCkuItYtpH7mwr8WEA4mW8artg2Bz2XYb7BGtB0xkjBsCND5/Fz4Qsw9isD59vz5WYniw28DL+SvA8zULo1fMtkRORlv0Qg5cCX+VO2rWreGb7XRpZsurebK3xmS1dSdT++g+zWYsnkpbszqzBmUCarOlW949uJZkP0haOipWFM9M9FmZNhZw+8Ualiow+nBpc2CfDprVJjWONkFUcZwtzeQ90H0Yj/WaMx8I4T9pRzEvdxTflGHAJwnGSHjV3uBlg/FmXRbNpf2UJVg+XFeNNnqEd67tAO+xZGZTVgHoI31ko1nY214q7FKjGcRq8+hGnGCrg2yHTp6WbdcbJNhSzBHmdvYa0hi2ZNxQsTdyws77X7e7zJvWFP8JuLeyWddPehxgH8pnHeQudBAP2rPnG4JhEk52FF8CuM5bsPA7nA0HxFhxqiPo5gK4avkaKoliNqzYB+FMMpsz9l0YlSN8bOMjaDZEWtXamUaHUReZiu+1hb3UyGNINhWxmCzYl9tqti23bOZyqOhsc7q5GMQ29TprweL1UP0tjvhtdNb5MbeD9Fqk8cPILOFD1/XikfHHu1ToakmAcoCpHHsvEpYT4WDmtRuVIen2KxX3JitNPDXeMGetBtZpcpuOW/6i2RVqELGR4Y6B4RyrZm47eOOuNsV7c15+8OJqETN2bpH2JZ2np24qzUJ06kSiaGvE2qOGKJmqRoKea4Yj0xnxKng7UN9EZZ0d8jCQPorIOshb4qLfiusFK77GWONFv3rApl+H5h1WRtJlRDQ7R+a2GlIvqpHhJQrb8IUnwUJfjVMRxKRmw0zaGJJYg3BtUxel4z7MFPDli4f10btKC6ysXjJX4OwLZA4uGAZzpmQ395mZy7thnrJYcDsyH0BiXT/qYSh9LIV1Ob+iC6gSPwffn7IdfNQIRF5TXwfdLr6WnMXt3ANGHWGFZhuaYhiZrREAqaBm3/lxvekYI2jbwfpYSc46g+acvOaRw5pb76ozfM4+VilOF9q+iKNsO8KG01guEWMVvGR6SusWnUejkfqmzZd/PqLfTAdcPelxz/uHGm0dLTfz0nMz/GpVSq8QAxCGH8vSgKshcDsx9XYWYHFli/PIwjR1Gjt/bRABtfFC0YN1SAkbazTQOamMYwbtley1TeGFRguOw6IAi774zwo0pmZ9scwGOHeE9tgJcOFcPEIC+87qwNYSmAgat8791DrD77xTH4fYR/FXn7pbHywg/GxDBfns17YHXiN1pcAzHZZe12HdMylIwV8yrE8cOGu7sIhKJgwQcJfNaP2SW4w+oLVU3C2QsavYBmJ2rUZ7ZeVQp+7oTuG5N2GLpo7RY3JVGg3sQxzwl4XGXMuNFKdS64u9SSwvk7fxV78h7XH01eePfByAv4wM67Kg9YsqweV6hOGrdrxPNC6EcU2KRUh3SLF6kiwd57KBxQkyeCv/OrAt88wd5l40B23AcnDktsuKATuvOHZelibNpnEYH8wh4Mlt9OrSZpM+B6SaQM/cdoddem5T+cXAmwwA2Ibf9ZJpK+1ttse/4e3N5NW1gx4G10dSV3TcI7yEqRledTymV7Cswn6iH0CVTwRx8x1J3GtjdczTBdhlbrx6nwo7IoOXryl9rDRxDnPzvaZaEvOXHJjZeDoUKlczsXmicFk783DiWF1iwWTfY+EpLQELcw6Mqq39AnHaMoVhbTdgK0hPY99u8CL4YzLxmyisTxx1M14/mXD8OCrLDgFHl8kckM9xTfASn3foTo+T9dfUa64v+4q7vTZAt9Jzd27EaDp6WsVEsAIpZhvSW1HuAjRpVq4OZo2JytceTtFKL5mjH5wzqFbSUhmjL+uuMDtG9M4xWlT3juw+G4b1ljuori8dur/Mqf00nuOGpa0/QOwtPNbVgx6K1IctGB53YC83YK9eq/Ka2RWeXKqk1zNk8vYCtiBK2jqdXQ3raZCgNHx4A9eg3QoJotR038O1SQQ6fQe4Nt7+x/s53hl5jMOVuifEayX0aLXNvWkPwERNYm0p4mbqehvWqM3+EiFfsxr2vawQKlPeNLs6Bme/qfP6zHEPxetjma3LagAvRS96VZf9muAjPEs+kOuCl9v1LjHXWsmnZvIT21oowhpFWJ3qxXW4pm4DrTXXdpIH2HCybagdUtq35WCWVtihYE2mRbuA6AjUbNu9tRXcfAtpfcfP2Oqjp1pOSqJZ3l9SZtgz8GWh/H5m649P7rdyBZ8+7bGlwENZrsu5Fl3YYJBfXYl9RY/F4CcKAb1eucodhSuuqsBz5xZcAqlRvGhbC7ZdrBKOLfTfRQG02dugZqMPDl4huzCYorYqWuJhxZDUaLJu4nXvJQZSpUBIh4VIsONpGo7ZSnLrCfuuNLYEAcqaL+5vogmO1+Jjcfsgnuuzt+1jua7DMgxc3rnA130IXsN1mZwQBe7X6llyvL2ezS6MCXx672rf8hNta1Nd2wT2JVlm45l4G2jNwZEWtWOKAXY4N9I2gOEFhhNPdg5njjRbA7zPHYxs2sheFrxjVc5uihO4lyzYS1u+c2i2B0ERgTwQxA/ju1557GPB/GVEW4eEzwuhAftz3C/wZpGTwtdRroZ86h123dDmtHNv+W0n76o1KjZh3JKhO2GZW9KyuWo6rM7aycNyu8Nkiavm9h5QONBes1eHGUQqSZU2EYZsdwNvYoHcChl1dd8WB4W2YxQ4jZEXz1O77jsL37dSX5887KHIfah66zAn48skBMZn9teGeuvJktcLzXYp39KrW9+id2x9G+5Y5IrzPIRgAq/yOaljJLWmrrRHXQkzWiCEayzSwNxqs53/JYU6LasdNrymKjcvJ3ADoTHLY0wLnl4wVCcxzSjbazY0ePSUsVkwxYAiWG+zmH8I8/UYzutLs10Uh45M6FK4xerP+Vp4HgO92YNO85Iwr+cl6e0lwnYLlK6nZrEDsKmP7eQuNYQqaOmiKbND+kKy2bm3LcguIx/bxQBq6UhPG3rIQBg+kBRry1/2ZqO9mHNiU+hC1vahA2B1VFCmsYkGo50tNvZQu8dDAPom0dYDaK4vS3ARHlZkQPiydBV6xisPeznsGdBJ5qw4HfdjneEaNv0lR/lWaCrsRPdTM0Jz6GOzU3uS1doWwmp3HTPEx04v0pnScROr4kOyo6dCG7CdMH8f+fGrazyl5BytCgcNXAB7Brt2ThcpldBE0lAVEmCg2H4GfUcpyhw7FemNuq1HcVyPY7f+DF4rL7uspAuoBtozv3aby8/dCM9iZPBqjMwdppnbHng2On3Gu8CcCjIAkWbuIaxiorTiabJ415M49ohg7i2WRgLiJeHWfYuuD1fojue0vnZcBy/CPmZLFW17u7sDdikb3ntMn05SupPEYy5MBsmktykKHsRrPYzR+hO4LIqDSNsPS4fmeNVxgF8T6ul0otFGUKerpoQKt/tmVVrveW6OMSfPFbT2ciE1yNGrDew6aWwEUTXrO2AbTa2nlq9NIMwMX6AzD/MtQ2vZWm8CuXZ2bXOrKDcsK3MMCt9LC/vfabsbrMnLR1vJsmrOt3kQPZTPeiyT9WdxWHjwyniJMfyD2IXt2eW1LgTHInU7yB7rAOX0q1kcfLvWkJQmdTi9X3X22OHH3XrX2pF1vW3OtNMYMrYPG0bbqVtCzYmXkLYxoG3f6zH7kcVyyxUdsPqLkdE2frEeY2tnErZ9EVtN15ZCUIiB3iuVihrIjHybKfHDCazHU1d/Kml1XJBBuIBwJF4XbL0m+dvjxF9TGa7Ov0jkDlci3gGxp1tcCdWjMXaE0iVh2nxiwtrbBsQdFneu1rTtzRaeoEE7QrxIvNWRumqwjWf3jZ1Yv6jDZ6/mJdKrGtROkImZfRpEshhTE32xTEZomG800ngMa/UovurLM1WH6GQEuViIdbXna7LYeEW7hfySPXAoY0WvlrFxu67AvW1y/3yBq7GpakZQMpfIwC1dCRldY/betw8LDilvY4QvndxRSqw2uu3Qbu2QjhpVu9Ei6RbcswkDNGYwyNWY07NZi21RIGXB2HizXqo6/Lw4+L/+/f8D';

const FORBIDDEN_KEYS = new Set<string>(['__proto__', 'constructor', 'prototype']);

function assertSafeManifestTree(val: unknown): void {
  if (typeof val !== 'object' || val === null) return;
  if (Array.isArray(val)) {
    for (let i = 0; i < val.length; i++) assertSafeManifestTree(val[i]);
    return;
  }
  const names = Object.getOwnPropertyNames(val);
  for (let i = 0; i < names.length; i++) {
    const k = names[i];
    if (FORBIDDEN_KEYS.has(k)) throw new RangeError(`Prototype pollution key forbidden in manifest: ${k}`);
    assertSafeManifestTree((val as Record<string, unknown>)[k]);
  }
}

/** Decode the raw-DEFLATE Base64 M64 manifest under a strict fail-closed byte cap. */
export function decodeM64ManifestPayload(
  payloadZ64: string,
  maxOutputBytes: number = M64_MANIFEST_MAX_INFLATED_BYTES,
): M64ShardManifest {
  if (!Number.isInteger(maxOutputBytes) || maxOutputBytes < 0 || maxOutputBytes > M64_MANIFEST_MAX_INFLATED_BYTES) {
    throw new RangeError(`Invalid M64 manifest maxOutputBytes ${String(maxOutputBytes)}`);
  }
  const parsed: unknown = JSON.parse(decodeUtf8Bytes(inflateRawBase64(payloadZ64, maxOutputBytes)));
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new RangeError('Invalid M64 manifest JSON payload');
  }
  assertSafeManifestTree(parsed);
  const obj = parsed as Record<string, unknown>;
  if (
    typeof obj.schemaVersion !== 'string' ||
    typeof obj.version !== 'string' ||
    obj.deliveryTier !== 'tier1b_pooled' ||
    !Array.isArray(obj.shards) ||
    typeof obj.trackA !== 'object' ||
    obj.trackA === null ||
    Array.isArray(obj.trackA) ||
    typeof obj.trackB !== 'object' ||
    obj.trackB === null ||
    Array.isArray(obj.trackB)
  ) {
    throw new RangeError('Malformed M64 manifest structure');
  }
  const frozenShards = Object.freeze(
    obj.shards.map((entry, idx) => {
      if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
        throw new RangeError(`Malformed M64 manifest shard entry at index ${idx}`);
      }
      const e = entry as Record<string, unknown>;
      if (typeof e.shardPath !== 'string' || e.shardPath.length === 0 || typeof e.sha256File !== 'string') {
        throw new RangeError(`Missing shardPath or sha256File at manifest index ${idx}`);
      }
      return Object.freeze({ ...(e as unknown as M64ShardManifestEntry) });
    }),
  );
  return Object.freeze({
    ...(obj as unknown as M64ShardManifest),
    trackA: Object.freeze({ ...(obj.trackA as M64TrackSummary) }),
    trackB: Object.freeze({ ...(obj.trackB as M64TrackSummary) }),
    shards: frozenShards,
  });
}

/** Lightweight Tier 1B pooled .ohge v1 manifest (zero coordinate vectors, strictly lazy). */
export const M64_SHARD_MANIFEST: M64ShardManifest = decodeM64ManifestPayload(M64_MANIFEST_Z64);

/** Null-prototype SHA-256 SRI lookup table keyed by relative .ohge shardPath. */
export const OHGE_SHARD_INTEGRITY_MANIFEST: Readonly<Record<string, OhgeShardIntegrityEntry>> = (() => {
  const rec = Object.create(null) as Record<string, OhgeShardIntegrityEntry>;
  for (let i = 0; i < M64_SHARD_MANIFEST.shards.length; i++) {
    const s = M64_SHARD_MANIFEST.shards[i];
    rec[s.shardPath] = Object.freeze({
      sha256File: s.sha256File,
      sha256Inflated: s.sha256Inflated,
      crc32Compressed: s.crc32Compressed,
      ohgeFileBytes: s.ohgeFileBytes,
      inflatedBytes: s.inflatedBytes,
      maxOutputLengthCap: s.maxOutputLengthCap,
    });
  }
  return Object.freeze(rec);
})();

/** Look up one M64 shard entry by (track, epoch, worldScope). */
export function getM64ShardEntry(
  track: 'track_a' | 'track_b',
  epoch: ExtendedMapEpoch,
  worldScope: RegionalWorldScopeId,
): M64ShardManifestEntry | undefined {
  for (let i = 0; i < M64_SHARD_MANIFEST.shards.length; i++) {
    const s = M64_SHARD_MANIFEST.shards[i];
    if (s.track === track && s.epoch === epoch && s.worldScope === worldScope) return s;
  }
  return undefined;
}

/** Filter M64 shard entries by optional track, epoch, and/or worldScope. */
export function listM64Shards(filter?: {
  readonly track?: 'track_a' | 'track_b';
  readonly epoch?: ExtendedMapEpoch;
  readonly worldScope?: RegionalWorldScopeId;
}): readonly M64ShardManifestEntry[] {
  if (!filter) return M64_SHARD_MANIFEST.shards;
  return M64_SHARD_MANIFEST.shards.filter(
    s =>
      (!filter.track || s.track === filter.track) &&
      (!filter.epoch || s.epoch === filter.epoch) &&
      (!filter.worldScope || s.worldScope === filter.worldScope),
  );
}
