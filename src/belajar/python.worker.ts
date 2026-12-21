/**
 * Menjalankan Python di browser (Pyodide), di luar halaman utama supaya perulangan tanpa henti tidak membekukan halaman.
 * Berkasnya, sekitar 6 MB, diunduh dari jsDelivr saat tombol Jalankan pertama kali ditekan.
 */
const CDN = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';

const PENJALAN = `
import builtins, sys, traceback

def _jalankan(kode, masukan):
    antrian = iter(masukan)
    def _input(tanya=""):
        try:
            jawab = next(antrian)
        except StopIteration:
            print(tanya)
            raise EOFError("jawaban untuk input() sudah habis") from None
        print(f"{tanya}{jawab}")
        return jawab
    builtins.input = _input
    try:
        exec(compile(kode, "program.py", "exec"), {"__name__": "__main__"})
    except SystemExit:
        pass
    except BaseException as e:
        sys.stdout.flush()
        if isinstance(e, ModuleNotFoundError):
            e.args = (f"No module named {e.name!r}",)
            e.msg = e.args[0]
        tb = e.__traceback__.tb_next if e.__traceback__ else None
        baris = [b for b in traceback.format_exception(type(e), e, tb) if '"<exec>"' not in b]
        if tb is None:
            baris = [b for b in baris if not b.startswith("Traceback")]
        return type(e).__name__, "".join(baris).rstrip()
    finally:
        sys.stdout.flush()
    return None
`;

let mesin: Promise<any> | undefined;
const siapkan = async () => {
  const { loadPyodide } = await import(/* @vite-ignore */ `${CDN}pyodide.mjs`);
  const py = await loadPyodide({ indexURL: CDN });
  const keluar = { batched: (teks: string) => postMessage({ jenis: 'teks', teks: `${teks}\n` }) };
  py.setStdout(keluar);
  py.setStderr(keluar);
  py.runPython(PENJALAN);
  return py;
};

self.onmessage = async ({ data }: MessageEvent<{ kode: string; masukan: string[] }>) => {
  let py;
  try {
    py = await (mesin ??= siapkan());
  } catch {
    mesin = undefined;
    return postMessage({ jenis: 'gagal' });
  }
  postMessage({ jenis: 'mulai' });
  const masukan = py.toPy(data.masukan);
  const galat = py.globals.get('_jalankan')(data.kode, masukan)?.toJs();
  masukan.destroy();
  postMessage({ jenis: 'selesai', galat });
};
