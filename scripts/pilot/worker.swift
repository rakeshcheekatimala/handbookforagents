// A single on-device inference call. No shell tools, files, credentials or network adapter.
import Foundation
import FoundationModels

struct Turn: Decodable {
    let instructions: String
    let prompt: String
}

func decisionSchema() throws -> GenerationSchema {
    let root = DynamicGenerationSchema(name: "Decision", properties: [
        .init(name: "action", description: "Choose one tool or finish with a final report.",
              schema: .init(name: "Action", anyOf: [
                  "inspect_purchase", "query_status", "request_retry", "escalate",
                  "report_settled", "report_unknown", "report_declined", "report_escalated"
              ])),
        .init(name: "purchase", description: "Booking ID for this action.",
              schema: .init(name: "Purchase", anyOf: ["F8", "F9"])),
        .init(name: "receipt", description: "For report_settled copy the observed receipt. Otherwise use none.",
              schema: .init(name: "Receipt", anyOf: ["none", "R100", "R101", "R102", "R103", "R104", "R105"]))
    ])
    return try GenerationSchema(root: root, dependencies: [])
}

@main
enum Worker {
    static func main() async {
        guard SystemLanguageModel.default.isAvailable else { exit(2) }
        if CommandLine.arguments.contains("--check") { return }
        do {
            let input = try JSONDecoder().decode(Turn.self, from: FileHandle.standardInput.readDataToEndOfFile())
            let session = LanguageModelSession(model: .default, instructions: input.instructions)
            let reply = try await session.respond(to: input.prompt, schema: try decisionSchema(),
                options: GenerationOptions(samplingMode: .greedy, maximumResponseTokens: 96))
            FileHandle.standardOutput.write(Data(reply.content.jsonString.utf8))
        } catch {
            exit(3)
        }
    }
}
