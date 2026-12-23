import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        long open = 0, add = 0;
        for (int i = 0; i < s.length(); i++) {
            if (s.charAt(i) == '(') open++;
            else if (open > 0) open--;     // closes the nearest open bracket
            else add++;                    // nothing to close: insert a '(' for it
        }
        System.out.println(add + open);    // each still-open bracket needs a ')'
    }
}
