
const WANDBOX_API = "https://wandbox.org/api/compile.json";

const LANGUAGE_COMPILERS = {
  javascript: "nodejs-20.17.0",
  python: "cpython-3.10.22",
  java: "openjdk-jdk-22+36",
};

export async function executeCode(language, code) {
  try {
    const compiler = LANGUAGE_COMPILERS[language];

    if (!compiler) {
      return {
        success: false,
        error: `Unsupported language: ${language}`,
      };
    }

    const response = await fetch(WANDBOX_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        compiler,
        code,
        stdin: "",
      }),
    });

    if (!response.ok) {
      return {
        success: false,
        error: `Wandbox API Error: ${response.status}`,
      };
    }

    const data = await response.json();

    const output = data.program_output || "";
    const errors = [
      data.compiler_error,
      data.program_error,
    ].filter(Boolean).join("\n");

    if (String(data.status) !== "0" || errors) {
      return {
        success: false,
        output,
        error: errors || `Execution failed: ${data.status}`,
      };
    }

    return {
      success: true,
      output: output || "No output",
    };

  } catch (error) {
    return {
      success: false,
      error: `Failed to execute code: ${error.message}`,
    };
  }
}

