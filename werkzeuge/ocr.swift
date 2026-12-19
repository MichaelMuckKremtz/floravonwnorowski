import Vision
import AppKit
for p in CommandLine.arguments.dropFirst() {
  guard let img = NSImage(contentsOfFile: p) else { continue }
  var rect = CGRect(origin: .zero, size: img.size)
  guard let cg = img.cgImage(forProposedRect: &rect, context: nil, hints: nil) else { continue }
  let r = VNRecognizeTextRequest()
  r.recognitionLanguages = ["de-DE"]
  r.recognitionLevel = .accurate
  try? VNImageRequestHandler(cgImage: cg).perform([r])
  let lines = (r.results ?? []).compactMap { $0.topCandidates(1).first?.string }
  try? lines.joined(separator: "\n").write(toFile: p.replacingOccurrences(of: ".jpg", with: ".ocr.txt"), atomically: true, encoding: .utf8)
}
