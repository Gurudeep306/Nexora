import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        String a = in.readLine().trim(), b = in.readLine().trim();
        int i = 0;
        while (i < a.length() && i < b.length() && a.charAt(i) == b.charAt(i)) i++;
        char r;
        if (i == a.length() && i == b.length()) r = '=';
        else if (i == a.length()) r = '<';
        else if (i == b.length()) r = '>';
        else r = a.charAt(i) < b.charAt(i) ? '<' : '>';
        System.out.println(r);
    }
}
