// ignore_for_file: avoid_web_libraries_in_flutter, deprecated_member_use
import 'dart:html' as html;

Future<String?> fetchJsonString(String url) async {
  try {
    return await html.HttpRequest.getString(url)
        .timeout(const Duration(seconds: 4));
  } catch (_) {
    return null;
  }
}
